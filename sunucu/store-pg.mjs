// PostgreSQL deposu: shared/memstore.js MemoryStore ile BİREBİR aynı arayüz ve anlam (bkz. oradaki açıklama).
// Kayıtlar JSON METNİ olarak tutulur (jsonb anahtar sırasını değiştirir; belirlenimci savaş yeniden oynatımı için
// kayıt baytı baytına geri gelmeli). commit() tek işlemdir: SELECT … FOR UPDATE ile sürümler denetlenir, biri tutmazsa
// ROLLBACK ve false (dispatch yeniden dener). Kilitler sabit sırayla alınır (önce oyuncular id sırasıyla, sonra belgeler
// (coll,id) sırasıyla) → çok sunuculu kullanımda kilitlenme (deadlock) olmaz; yine de 40P01/40001 gelirse false döner.
import pg from 'pg';
import { GameError } from '../oyun-son/shared/util.js';
import { nameKey } from '../oyun-son/shared/memstore.js';

export const SCHEMA = `
CREATE TABLE IF NOT EXISTS dd_meta (k text PRIMARY KEY, v text NOT NULL);
CREATE TABLE IF NOT EXISTS dd_players (
  id serial PRIMARY KEY, token text NOT NULL UNIQUE, name_key text NOT NULL UNIQUE,
  state text NOT NULL, ver integer NOT NULL DEFAULT 1, updated timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS dd_docs (
  coll text NOT NULL, id text NOT NULL, doc text NOT NULL, ver integer NOT NULL, seq bigserial NOT NULL,
  k1 text, n1 double precision NOT NULL DEFAULT 0, n2 double precision NOT NULL DEFAULT 0,
  PRIMARY KEY (coll, id));
CREATE INDEX IF NOT EXISTS dd_docs_k1n1 ON dd_docs (coll, k1, n1);
CREATE INDEX IF NOT EXISTS dd_docs_k1n2 ON dd_docs (coll, k1, n2);
INSERT INTO dd_meta (k, v) VALUES ('schema', '1') ON CONFLICT (k) DO NOTHING;`;
const RETRY = new Set(['40P01', '40001']); // kilitlenme, serileştirme: çağıran yeniden dener

export class PgStore {
  constructor(opts) { this.pool = opts instanceof pg.Pool ? opts : new pg.Pool(typeof opts === 'string' ? { connectionString: opts, max: 10 } : opts); }
  async init() { await this.pool.query(SCHEMA); return this; }
  async create(tokenHash, state) {
    try {
      const r = await this.pool.query('INSERT INTO dd_players (token, name_key, state) VALUES ($1, $2, $3) RETURNING id', [tokenHash, nameKey(state.name), JSON.stringify(state)]);
      return { id: r.rows[0].id };
    } catch (e) {
      if (e.code === '23505' && /name_key/.test(e.constraint || e.detail || '')) throw new GameError('name-taken', 'Bu isim alınmış.');
      throw e;
    }
  }
  async remove(id) { const r = await this.pool.query('DELETE FROM dd_players WHERE id = $1', [id]); return r.rowCount > 0; }
  async nameTaken(n) { const r = await this.pool.query('SELECT 1 FROM dd_players WHERE name_key = $1', [nameKey(n)]); return r.rowCount > 0; }
  async byId(id) {
    if (!Number.isInteger(+id) || +id <= 0 || +id > 2147483647) return null;
    const r = await this.pool.query('SELECT id, state, ver FROM dd_players WHERE id = $1', [+id]);
    return r.rowCount ? { id: r.rows[0].id, state: JSON.parse(r.rows[0].state), ver: r.rows[0].ver } : null;
  }
  async byToken(tokenHash) {
    const r = await this.pool.query('SELECT id, state, ver FROM dd_players WHERE token = $1', [tokenHash]);
    return r.rowCount ? { id: r.rows[0].id, state: JSON.parse(r.rows[0].state), ver: r.rows[0].ver } : null;
  }
  async save(id, state, ver) { return this.commit([{ t: 'player', id, state, ver }]); }
  async get(coll, id) {
    const r = await this.pool.query('SELECT doc, ver FROM dd_docs WHERE coll = $1 AND id = $2', [coll, String(id)]);
    return r.rowCount ? { id: String(id), doc: JSON.parse(r.rows[0].doc), ver: r.rows[0].ver } : null;
  }
  async query(coll, { k1, n1min = -Infinity, n1max = Infinity, order, limit = 50 } = {}) {
    const w = ['coll = $1'], a = [coll];
    if (k1 !== undefined) { if (k1 === null) w.push('k1 IS NULL'); else { a.push(String(k1)); w.push(`k1 = $${a.length}`); } }
    if (Number.isFinite(n1min)) { a.push(n1min); w.push(`n1 >= $${a.length}`); }
    if (Number.isFinite(n1max)) { a.push(n1max); w.push(`n1 <= $${a.length}`); }
    // MemoryStore (Map) ekleme sırasını korur, sıralaması kararlıdır → burada seq (ilk ekleniş sırası; güncellemede değişmez)
    const ord = order ? `ORDER BY ${order.replace('-', '') === 'n2' ? 'n2' : 'n1'} ${order[0] === '-' ? 'DESC' : 'ASC'}, seq` : 'ORDER BY seq';
    a.push(Math.max(0, Math.min(+limit || 0, 200)));
    const r = await this.pool.query(`SELECT id, doc, ver FROM dd_docs WHERE ${w.join(' AND ')} ${ord} LIMIT $${a.length}`, a);
    return r.rows.map(x => ({ id: x.id, doc: JSON.parse(x.doc), ver: x.ver }));
  }
  async commit(ops) {
    if (!ops.length) return true;
    const c = await this.pool.connect();
    try {
      await c.query('BEGIN');
      // Kilit sırası sabit: oyuncular (id), sonra belgeler (coll, id)
      const pl = [...new Set(ops.filter(o => o.t === 'player').map(o => +o.id))].sort((x, y) => x - y);
      const dk = [...new Set(ops.filter(o => o.t !== 'player').map(o => o.coll + '\u0000' + String(o.id)))].sort();
      const pver = new Map(), dver = new Map();
      if (pl.length) for (const r of (await c.query('SELECT id, ver FROM dd_players WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE', [pl])).rows) pver.set(r.id, r.ver);
      for (const k of dk) { const [coll, id] = k.split('\u0000'); const r = await c.query('SELECT ver FROM dd_docs WHERE coll = $1 AND id = $2 FOR UPDATE', [coll, id]); dver.set(k, r.rowCount ? r.rows[0].ver : undefined); }
      for (const o of ops) { // önce hepsini denetle (MemoryStore ile aynı kurallar)
        if (o.t === 'player') { const v = pver.get(+o.id); if (v === undefined || v !== o.ver) { await c.query('ROLLBACK'); return false; } continue; }
        const v = dver.get(o.coll + '\u0000' + String(o.id));
        if (o.t === 'del') { if (v === undefined || (o.ver !== undefined && v !== o.ver)) { await c.query('ROLLBACK'); return false; } }
        else if (o.ver === null) { if (v !== undefined) { await c.query('ROLLBACK'); return false; } }
        else if (o.ver !== undefined && (v === undefined || v !== o.ver)) { await c.query('ROLLBACK'); return false; }
      }
      for (const o of ops) {
        if (o.t === 'player') { await c.query('UPDATE dd_players SET state = $2, ver = ver + 1, updated = now() WHERE id = $1', [+o.id, JSON.stringify(o.state)]); continue; }
        const id = String(o.id);
        if (o.t === 'del') { await c.query('DELETE FROM dd_docs WHERE coll = $1 AND id = $2', [o.coll, id]); continue; }
        await c.query(`INSERT INTO dd_docs (coll, id, doc, ver, k1, n1, n2) VALUES ($1, $2, $3, 1, $4, $5, $6)
          ON CONFLICT (coll, id) DO UPDATE SET doc = EXCLUDED.doc, ver = dd_docs.ver + 1, k1 = EXCLUDED.k1, n1 = EXCLUDED.n1, n2 = EXCLUDED.n2`,
          [o.coll, id, JSON.stringify(o.doc), o.k1 ?? null, o.n1 ?? 0, o.n2 ?? 0]);
      }
      await c.query('COMMIT');
      return true;
    } catch (e) {
      try { await c.query('ROLLBACK'); } catch { }
      if (RETRY.has(e.code)) return false;
      throw e;
    } finally { c.release(); }
  }
  async count() { return +(await this.pool.query('SELECT count(*)::int AS n FROM dd_players')).rows[0].n; }
  async close() { await this.pool.end(); }
}
