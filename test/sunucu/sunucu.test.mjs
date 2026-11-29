// Sunucu ve PostgreSQL kabul testleri (node:test). Gerçek PostgreSQL ister:
//   export DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh) ; node --test test/sunucu/
// DATABASE_URL yoksa PostgreSQL testleri ATLANIR (geçti sayılmaz; çıktıda 'skip' görünür).
import test from 'node:test'; import assert from 'node:assert/strict'; import pg from 'pg';
import { MemoryStore } from '../../oyun-son/shared/memstore.js';
import { GameError } from '../../oyun-son/shared/util.js';
import { createServer } from '../../sunucu/sunucu.mjs';

const URL_ = process.env.DATABASE_URL; const skip = !URL_ && 'DATABASE_URL yok (bash test/sunucu/pg-hazirla.sh)';
let PgStore; if (URL_) ({ PgStore } = await import('../../sunucu/store-pg.mjs'));
async function freshPg() { const s = new PgStore(URL_); await s.pool.query('DROP TABLE IF EXISTS dd_players, dd_docs, dd_meta'); return s.init(); }

// Aynı işlem dizisi iki depoda aynı sonucu vermeli (MemoryStore = başvuru anlamı)
async function senaryo(s) {
  // oyuncu kimliği sayısı depo ayrıntısıdır (PostgreSQL serial başarısız eklemede numara tüketir): A/B etiketiyle karşılaştır
  const log = [], ad = new Map(); const L = x => log.push(JSON.parse(JSON.stringify(x ?? null, (k, v) => (k === 'id' && typeof v === 'number' && ad.has(v) ? ad.get(v) : v))));
  const a = await s.create('t1', { name: 'Ali Veli', lvl: 1, z: { b: 1, a: 2 } }); ad.set(a.id, 'A'); L(a);
  await assert.rejects(() => s.create('t2', { name: 'ali  VELİ'.replace('İ', 'i') }), e => e instanceof GameError && e.code === 'name-taken');
  const b = await s.create('t2', { name: 'Berk', lvl: 3 }); ad.set(b.id, 'B'); L(b);
  L(await s.byToken('t1')); L(await s.byId(b.id)); L(await s.byId(999)); L(await s.byId('abc')); L(await s.byToken('yok'));
  L(await s.commit([{ t: 'player', id: a.id, state: { name: 'Ali Veli', lvl: 2 }, ver: 1 }]));
  L(await s.commit([{ t: 'player', id: a.id, state: { name: 'Ali Veli', lvl: 9 }, ver: 1 }])); // eski sürüm → false
  L(await s.commit([{ t: 'put', coll: 'c', id: 'x', doc: { n: 1 }, ver: null, k1: 'k', n1: 5, n2: 1 }]));
  L(await s.commit([{ t: 'put', coll: 'c', id: 'x', doc: { n: 2 }, ver: null, k1: 'k', n1: 5 }])); // zaten var → false
  L(await s.commit([{ t: 'put', coll: 'c', id: 'y', doc: { n: 3 }, ver: null, k1: 'k', n1: 2, n2: 9 }, { t: 'put', coll: 'c', id: 'z', doc: { n: 4 }, ver: null, k1: 'j', n1: 7 }]));
  L(await s.commit([{ t: 'put', coll: 'c', id: 'w', doc: { n: 5 }, ver: null, k1: 'k', n1: 5 }]));
  // atomiklik: ikinci işlem tutmazsa birincisi de yazılmaz
  L(await s.commit([{ t: 'put', coll: 'c', id: 'x', doc: { n: 99 }, ver: 1 }, { t: 'player', id: b.id, state: { name: 'Berk' }, ver: 7 }])); L(await s.get('c', 'x'));
  L(await s.commit([{ t: 'put', coll: 'c', id: 'x', doc: { n: 10 }, ver: 1, k1: 'k', n1: 5 }])); L(await s.get('c', 'x'));
  L(await s.commit([{ t: 'put', coll: 'c', id: 'x', doc: { n: 11 }, k1: 'k', n1: 5 }])); // ver yok → üzerine yaz
  for (const q of [{}, { k1: 'k' }, { k1: 'k', order: 'n1' }, { k1: 'k', order: '-n1' }, { order: 'n2' }, { order: '-n2', limit: 2 }, { k1: 'k', n1min: 3, n1max: 5 }, { k1: 'yok' }, { limit: 0 }]) L(await s.query('c', q));
  L(await s.commit([{ t: 'del', coll: 'c', id: 'y', ver: 5 }])); L(await s.commit([{ t: 'del', coll: 'c', id: 'y' }])); L(await s.commit([{ t: 'del', coll: 'c', id: 'y' }]));
  L(await s.get('c', 'y')); L(await s.count()); L(await s.remove(b.id)); L(await s.byId(b.id)); L(await s.remove(b.id));
  L(await s.commit([])); return log;
}
test('PgStore = MemoryStore (aynı işlem dizisi, aynı sonuç)', { skip }, async () => {
  const p = await freshPg(); try { assert.deepEqual(await senaryo(p), await senaryo(new MemoryStore())); } finally { await p.close(); }
});
test('PgStore: aynı sürümle 25 eşzamanlı yazımdan tam biri kazanır', { skip }, async () => {
  const p = await freshPg();
  try {
    await p.commit([{ t: 'put', coll: 'kasa', id: '1', doc: { akce: 100 }, ver: null }]);
    const r = await Promise.all(Array.from({ length: 25 }, (_, i) => p.commit([{ t: 'put', coll: 'kasa', id: '1', doc: { akce: 100 - i }, ver: 1 }])));
    assert.equal(r.filter(Boolean).length, 1); assert.equal((await p.get('kasa', '1')).ver, 2);
    // çapraz kilit sırası: A [1,2] ve B [2,1] aynı anda → kilitlenme yok, ikisi de tamamlanır ya da false döner, hata fırlamaz
    const { id: i1 } = await p.create('a', { name: 'Bir' }), { id: i2 } = await p.create('b', { name: 'Iki' });
    const tur = await Promise.all(Array.from({ length: 30 }, (_, k) => p.commit(k % 2 ? [{ t: 'player', id: i1, state: { name: 'Bir', k }, ver: 1 }, { t: 'player', id: i2, state: { name: 'Iki', k }, ver: 1 }] : [{ t: 'player', id: i2, state: { name: 'Iki', k }, ver: 1 }, { t: 'player', id: i1, state: { name: 'Bir', k }, ver: 1 }])));
    assert.equal(tur.filter(Boolean).length, 1);
  } finally { await p.close(); }
});
test('JSON metni bayt bayt korunur (anahtar sırası, büyük sayı, Türkçe)', { skip }, async () => {
  const p = await freshPg();
  try { const st = { name: 'Şükrü Öz', z: 1, a: { y: [3, 2, 1], b: 1.5e300, c: 'ğüşiöç' }, n: 9007199254740991 };
    const { id } = await p.create('tk', st); const r = await p.byId(id); assert.equal(JSON.stringify(r.state), JSON.stringify(st)); } finally { await p.close(); }
});

// ---- HTTP: iki sunucu örneği aynı veritabanında (çoklu sunucu) ----
const listen = srv => new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv.address().port)));
const call = async (port, path, body, tok, sid) => { const r = await fetch(`http://127.0.0.1:${port}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(sid ? { 'X-DD-Session': sid } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json() }; };
const LOOK = { name: 'Kaan', race: 'ocak', cls: 'mage', gender: 'm' };

test('İki sunucu örneği + PostgreSQL: hesap, karakter, oturum devri, çift harcama yok', { skip }, async () => {
  const s0 = await freshPg(); await s0.close();
  const stA = await new PgStore(URL_).init(), stB = await new PgStore(URL_).init();
  const A = createServer(stA, { bots: true, static: false, sweepMs: 0, build: 'test-b1' }), B = createServer(stB, { bots: true, static: false, sweepMs: 0, build: 'test-b1' });
  const pa = await listen(A), pb = await listen(B);
  try {
    let r = await call(pa, '/api/auth/register', { user: 'oyuncu.1', pass: 'gizli1234' }); assert.equal(r.j.ok, true, JSON.stringify(r.j)); const tok = r.j.token;
    r = await call(pb, '/api/auth/register', { user: 'OYUNCU.1', pass: 'gizli1234' }); assert.equal(r.j.code, 'user-taken'); // büyük harf aynı ad
    r = await call(pb, '/api/auth/login', { user: 'oyuncu.1', pass: 'yanlis1234' }); assert.equal(r.status, 401);
    r = await call(pb, '/api/auth/login', { user: 'oyuncu.1', pass: 'gizli1234' }); assert.equal(r.j.ok, true); const tokB = r.j.token;
    r = await call(pa, '/api/char', { type: 'char.create', ...LOOK }, tok, 'sekmeA'); assert.equal(r.j.ok, true, JSON.stringify(r.j)); assert.equal(r.j.state.name, 'Kaan');
    assert.equal(r.j.state.guard, undefined); assert.equal(r.j.state.sess, undefined); // gizli alanlar istemciye gitmez
    r = await call(pb, '/api/char', { type: 'char.create', ...LOOK }, tokB, 'sekmeA'); assert.equal(r.j.code, 'name-taken'); // ad teklik iki örnekte
    // B örneğinden aynı oturumla işlem: kayıt ortak
    r = await call(pb, '/api/act', { type: 'ping' }, tokB, 'sekmeA'); assert.equal(r.j.ok, true); assert.equal(r.j.state.name, 'Kaan');
    // Eşzamanlı günlük ödül: iki örnekten 12 istek → tam bir kez verilir
    const once = r.j.state.akce;
    const rs = await Promise.all(Array.from({ length: 12 }, (_, i) => call(i % 2 ? pa : pb, '/api/act', { type: 'daily.gift' }, i % 2 ? tok : tokB, 'sekmeA')));
    const okN = rs.filter(x => x.j.ok).length, kodlar = rs.filter(x => !x.j.ok).map(x => x.j.code);
    assert.equal(okN, 1, JSON.stringify(kodlar)); assert.ok(kodlar.every(c => c === 'claimed' || c === 'conflict'), JSON.stringify(kodlar));
    r = await call(pa, '/api/act', { type: 'ping' }, tok, 'sekmeA'); const kazanc = rs.find(x => x.j.ok).j.state.akce - once; assert.ok(kazanc > 0); assert.equal(r.j.state.akce, once + kazanc);
    // Oturum devri: başka sekme /api/me ile devralır → eski sekme 409 + session kilidi
    r = await call(pb, '/api/me', {}, tokB, 'sekmeB'); assert.equal(r.j.ok, true); assert.equal(r.j.chars.chars.length, 1);
    r = await call(pa, '/api/act', { type: 'ping' }, tok, 'sekmeA'); assert.equal(r.status, 409); assert.equal(r.j.block?.kind, 'session');
    // Geliştirici işlemleri ve ödeme sunucuda kapalı
    r = await call(pb, '/api/act', { type: 'dev.level', lvl: 60 }, tokB, 'sekmeB'); assert.equal(r.j.ok, false);
    r = await call(pb, '/api/pay/order', {}, tokB, 'sekmeB'); assert.equal(r.j.code, 'pay-off');
    // Şifre değişimi bütün eski jetonları düşürür
    r = await call(pa, '/api/auth/password', { old: 'gizli1234', pass: 'yeniSifre9' }, tok); assert.equal(r.j.ok, true); const tok2 = r.j.token;
    r = await call(pb, '/api/me', {}, tokB); assert.equal(r.status, 401);
    r = await call(pb, '/api/me', {}, tok2, 'sekmeC'); assert.equal(r.j.ok, true);
    // Kötü girdiler: büyük gövde, bozuk JSON, kimliksiz
    const big = await fetch(`http://127.0.0.1:${pa}/api/act`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok2 }, body: 'x'.repeat(70000) }).catch(() => ({ status: 413 })); assert.equal(big.status, 413);
    const bad = await fetch(`http://127.0.0.1:${pa}/api/act`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok2 }, body: '{bozuk' }); assert.equal(bad.status, 400);
    r = await call(pa, '/api/act', { type: 'ping' }); assert.equal(r.status, 401);
  } finally { A.close(); B.close(); await stA.close(); await stB.close(); }
});

test('Eski sürüm sekmesi: derleme değişince işlem stale kilidi alır', { skip }, async () => {
  const s0 = await freshPg(); await s0.close(); const st = await new PgStore(URL_).init();
  const A = createServer(st, { static: false, sweepMs: 0, build: 'v1' }), port = await listen(A);
  try {
    const t = (await call(port, '/api/auth/register', { user: 'eski', pass: 'gizli1234' })).j.token;
    await call(port, '/api/char', { type: 'char.create', ...LOOK, name: 'Eskici' }, t, 's1');
    const r = await fetch(`http://127.0.0.1:${port}/api/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t, 'X-DD-Session': 's1', 'X-DD-Build': 'v0' }, body: '{"type":"ping"}' });
    const j = await r.json(); assert.equal(r.status, 409); assert.equal(j.block?.kind, 'stale');
  } finally { A.close(); await st.close(); }
});

// Bellek/dosya deposuyla da aynı uçlar çalışır (PostgreSQL olmadan)
test('Dosya deposu: kayıt → karakter → işlem → yeniden açılışta kayıt korunur; bozuk dosya ezilmez', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const { FileStore } = await import('../../sunucu/store-file.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'korant-')), f = path.join(dir, 'd.json');
  let st = await new FileStore(f).init(); let A = createServer(st, { static: false, sweepMs: 0, build: 'f1' }); let port = await listen(A);
  const t = (await call(port, '/api/auth/register', { user: 'dosya', pass: 'gizli1234' })).j.token;
  let r = await call(port, '/api/char', { type: 'char.create', ...LOOK, name: 'Dosyaci' }, t, 's'); assert.equal(r.j.ok, true);
  r = await call(port, '/api/act', { type: 'daily.gift' }, t, 's'); assert.equal(r.j.ok, true); const ak = r.j.state.akce;
  A.close(); await st.close();
  st = await new FileStore(f).init(); A = createServer(st, { static: false, sweepMs: 0, build: 'f1' }); port = await listen(A);
  r = await call(port, '/api/act', { type: 'ping' }, t, 's'); assert.equal(r.j.state.akce, ak); A.close(); await st.close();
  fs.writeFileSync(f, '{yarım');
  await assert.rejects(() => new FileStore(f).init(), /dokunulmadı/);
  assert.ok(fs.readdirSync(dir).some(x => x.startsWith('d.json.bozuk-')));
});
