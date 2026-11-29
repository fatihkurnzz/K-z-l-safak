// Ortak savaş (19 Kas): aynı partideki oyuncular AYNI savaşta, yan yana, eş zamanlı oynar (Kristal Nöbeti partileri).
// Sunucu otoriterdir: savaş belgesi kurulumu (setup) ve sıralı hamle listesini (acts) tutar; motor deterministik olduğu için
// her istemci aynı kurulumu ve hamleleri oynatarak aynı savaşı görür (battle.js). Her birimin sahibi `ctl` (oyuncu kimliği):
//  - sıra kendi biriminde olan oyuncu hamlesini gönderir (coop.act); sunucu hamleyi kendi tekrarında doğrular
//  - TURN_MS içinde hamle gelmezse ilk yoklamada sunucu yapay zekâ seçimini yazar (kopan / bekleyen oyuncu oyunu kilitlemez)
//  - odaya katılmamış parti üyeleri (ve yapay katılımcılar) yapay zekâyla oynayan müttefik olarak savaşa girer (ai: true)
// Oda yaşamı: lobi (LOBBY_MS ya da partinin bütün gerçek oyuncuları gelince başlar) → savaş → bitti. Sonucu her oyuncu kendi
// kaydına coop.done ile alır; dalga ve kayıp partinin hanesine bir kez yazılır (nobet.js credit).
// Belge: coop/<id> = { id, key, party, br, status, created, startAt, humans:{pid:{nm,u,seen}}, setup, acts:[{c,by}], turnAt, over, done:{pid:1}, credited }
//        coopidx/<nöbet>:<parti> = { room }  (partinin açık odası)
import { Battle, ENGINE_V } from './battle.js';
import { fail } from './util.js';
import { stageDef, mobUnit, MOBS } from './zones.js';
import { botParty } from './bots.js';
import { CLASS_KEYS } from './content.js';
import { heroUnit } from './hero.js';
import { mainId } from './roster.js';
import { NOBET, stateOf, partyOf, getNobet, credit, minuteOf } from './nobet.js';

export const COOP = { lobbyMs: 8000, turnMs: 25000, turnCap: 420, waves: 3 };
const deadline = room => room.start + NOBET.runMin * 60000;
const scaleHp = (u, k) => ({ ...u, maxHp: Math.round(u.maxHp * k), atk: Math.round(u.atk * (0.7 + 0.3 * k)), mag: Math.round((u.mag || 0) * (0.7 + 0.3 * k)) });
const buff = (u, n) => (n > 0 ? { ...u, atk: Math.round(u.atk * (1 + NOBET.buff * n)), mag: Math.round((u.mag || 0) * (1 + NOBET.buff * n)), def: Math.round(u.def * (1 + NOBET.buff * n)) } : u);

// Parti birimleri: odadaki gerçek oyuncular kendi birimini oynar; öbür üyeler (yokken) yapay zekâyla
function partyUnits(room, g, docReg, buffs) {
  return g.members.slice(0, NOBET.partyMax).map(x => {
    const H = room.humans[x.id];
    if (H) return buff({ ...H.u, name: H.nm, ctl: x.id }, buffs);
    const R = docReg[x.id];
    if (R?.u) return buff({ ...R.u, name: R.nm, ai: true }, buffs);
    const ci = Math.max(0, CLASS_KEYS.indexOf(x.cls)), seed = (parseInt(String(x.id).split(':')[1], 10) || 7) * 4 + ci; // yapay katılımcı: sınıfına uygun tohum
    const u = botParty(seed >>> 0, x.lvl || 50, 0.8, x.f || g.f).units[0];
    return buff({ ...u, name: x.nm, ai: true }, buffs);
  });
}
// Dalgalar: nöbet bölgesinin aşamalarından, parti büyüklüğüne göre güçlenmiş; muhafız ve Lav Yürek nöbetin dakikasına göre
function wavesFor(room, n, S, lvl) {
  const z = room.br === 'high' ? 4 : 3, k = Math.max(1, n / 2.2), i = room.seq || 1;
  const pick = j => { let s = (z === 3 ? 10 : 1) + ((i * 3 + j) % (z === 3 ? 15 : 24)); if (s % 5 === 0) s++; return stageDef(`${z}-${s}`).waves; };
  if (S.bossReady) { const W = pick(0)[0]; return { waves: [[scaleHp(W[0], k), scaleHp(mobUnit(NOBET.boss, lvl), k * 0.9), scaleHp(W[1] || W[0], k)]], boss: 1, guard: 0 }; }
  const W = pick(0).slice(0, COOP.waves).map(w => w.map(u => scaleHp(u, k)));
  const guard = NOBET.buffAt.some((at, j) => S.m >= at && S.buffs <= j);
  if (guard) W[W.length - 1] = [...W[W.length - 1].slice(0, 2), scaleHp(mobUnit(NOBET.guard, lvl), k)];
  return { waves: W, boss: 0, guard: guard ? 1 : 0 };
}
// Odanın savaşını kurulumdan ve hamlelerden yeniden kurar (sunucu doğrulaması ve zaman aşımı için)
export function replayRoom(room) {
  const b = new Battle(room.setup);
  let r = b.advance();
  for (const a of room.acts) { if (r.over) break; r = b.advance(a.c); }
  return { b, r };
}

export function coopWorld({ put }) {
  const load = async (ctx, id) => { const r = await ctx.store.get('coop', String(id)); if (!r) fail('no-room', 'Savaş odası bulunamadı.'); return r; };
  const ctxOf = async (ctx, p) => {
    if (!p.nobet || p.nobet.left) fail('not-joined', `${NOBET.name}'ne kayıtlı değilsin.`);
    const N = await getNobet(ctx, { key: p.nobet.key, br: p.nobet.br, start: p.nobet.start }), S = stateOf(N.doc, ctx.now, ctx.bots), g = partyOf(S, ctx.pid);
    return { N, S, g };
  };
  // Lobi süresi dolduysa ya da partinin bütün gerçek oyuncuları geldiyse savaşı kurar
  async function maybeStart(ctx, R) {
    const room = R.doc;
    if (room.status !== 'lobby' || ctx.now >= deadline(room)) return false;
    const N = await getNobet(ctx, { key: room.key, br: room.br, start: room.start }), S = stateOf(N.doc, ctx.now, ctx.bots), g = S.P.find(x => x.id === room.party);
    if (!g || S.over || g.failed) { room.status = 'over'; room.over = { winner: 'B', reason: 'event-ended', sum: null }; return true; }
    const humans = g.members.filter(x => !x.bot).map(x => x.id), all = humans.every(id => room.humans[id]);
    if (ctx.now < room.startAt && !all) return false;
    const party = partyUnits(room, g, N.doc.reg, S.buffs), lvl = Math.round(party.reduce((a, u) => a + (u.lvl || 50), 0) / party.length);
    const W = wavesFor(room, party.length, S, lvl);
    room.setup = { party, waves: W.waves, seed: (Math.floor(ctx.rand() * 4294967296) >>> 0), enrageTurn: 0, turnCap: COOP.turnCap, restoreOnWave: false, lead: true, v: ENGINE_V };
    room.flags = { boss: W.boss, guard: W.guard };
    room.status = 'run'; room.turnAt = ctx.now + COOP.turnMs;
    return true;
  }
  // Sırası gelen oyuncu süreyi aştıysa yapay zekâ seçimini yazar (birden çok zaman aşımı peş peşe işlenir)
  function timeouts(ctx, room) {
    if (ctx.now >= deadline(room)) {
      if (room.status === 'lobby') { room.status = 'over'; room.over = { winner: 'B', reason: 'deadline', sum: null }; return true; }
      if (room.status === 'run') { const { b, r } = replayRoom(room); room.status = 'over'; room.over = { winner: r.over || 'B', sum: b.summary(), ...(r.over ? {} : { reason: 'deadline' }) }; return true; }
    }
    if (room.status !== 'run') return false;
    let changed = false;
    for (let guard = 0; guard < 20; guard++) {
      const { b, r } = replayRoom(room);
      if (r.over) { room.status = 'over'; room.over = { winner: r.over, sum: b.summary() }; return true; }
      if (ctx.now < room.turnAt) return changed;
      room.acts.push({ c: b.autoChoice(), by: 'auto' }); room.turnAt += COOP.turnMs; changed = true;
    }
    return changed;
  }
  // Parti sonucu bitişte; kişisel ödül coop.done ile veya nöbet sonrasında sunucu taramasıyla bir kez yazılır.
  const pendingIndex = room => {
    if (room.status === 'lobby' && !Object.keys(room.humans).length) return { k1: 'settled', n1: 0 };
    const open = room.status !== 'over';
    if (open) return { k1: 'pending', n1: Math.min(deadline(room), room.status === 'lobby' ? room.startAt : room.turnAt) };
    if (!room.credited) return { k1: 'pending', n1: 0 };
    if (Object.keys(room.humans).some(k => !room.done[k] && !room.forfeited?.[k])) return { k1: 'reward', n1: deadline(room) };
    return { k1: 'settled', n1: 0 };
  };
  const saveRoom = (ctx, R) => put(ctx, 'coop', R.doc.id, R.doc, R.ver, pendingIndex(R.doc));
  function resultOf(room) {
    if (!room.setup) return { won: false, res: { w: 0, d: 0, lost: 0, guard: 0, boss: 0 } };
    const won = room.over.winner === 'A', sum = room.over.sum, waves = room.setup.waves, n = won ? waves.length : sum.wave;
    let d = waves.slice(0, n).flat().reduce((a, u) => a + (u.maxHp || 0), 0);
    const boss = waves.flat().find(u => u.boss);
    if (!won && boss) d += Math.round((sum.bossDamage || 0) * boss.maxHp);
    return { won, res: { w: boss ? (won ? 1 : 0) : n, d, lost: won ? 0 : 1, guard: won && room.flags?.guard ? 1 : 0, boss: won && boss ? 1 : 0 } };
  }
  function record(ctx, doc, room) {
    if (room.setup) credit(doc, ctx, room.party, Object.keys(room.humans), resultOf(room).res);
    room.credited = 1;
  }
  // At the cutoff, close every indexed current room in one version-checked transaction.
  // Completed timeout waves count regardless of which player/sweeper closes first.
  async function closeDeadline(ctx, key, doc, current = null) {
    if (doc.end || ctx.now < doc.start + NOBET.runMin * 60000) return false;
    const pending = current ? [{ doc: current, current: true }] : [];
    for (const g of stateOf(doc, ctx.now, ctx.bots).P) {
      const I = await ctx.store.get('coopidx', `${key}:${g.id}`);
      if (!I || I.doc.room === current?.id) continue;
      const R = await ctx.store.get('coop', I.doc.room);
      if (!R || R.doc.key !== key || R.doc.party !== g.id || R.doc.credited) continue;
      timeouts(ctx, R.doc);
      if (R.doc.status === 'over') pending.push(R);
    }
    pending.sort((a, b) => a.doc.party - b.doc.party || String(a.doc.id).localeCompare(String(b.doc.id)));
    for (const R of pending) { record(ctx, doc, R.doc); if (!R.current) saveRoom(ctx, R); }
    doc.end = doc.start + NOBET.runMin * 60000;
    return true;
  }
  async function settle(ctx, room) {
    const N = await getNobet(ctx, { key: room.key, br: room.br, start: room.start }), doc = N.doc;
    if (!room.credited) {
      if (!(await closeDeadline(ctx, room.key, doc, room))) {
        record(ctx, doc, room);
        const S = stateOf(doc, ctx.now, ctx.bots);
        if ((S.won || S.lost) && !doc.end) doc.end = ctx.now;
      }
      put(ctx, 'nobet', room.key, doc, N.ver);
    }
    return doc;
  }
  // Eski odaların kimlikleri yetkili veri dökümünden verilir; depo arayüzünde sayfalı tam tarama yok.
  async function reindex(store, ids) {
    const out = { updated: 0, missing: 0, invalid: 0, conflicts: 0 };
    for (const id of new Set(ids.map(String))) {
      let finished = false;
      for (let attempt = 0; attempt < 4; attempt++) {
        const R = await store.get('coop', id);
        if (!R) { out.missing++; finished = true; break; }
        const r = R.doc;
        if (String(r.id) !== id || !Number.isFinite(r.start) || !r.humans || !r.done || !Array.isArray(r.acts) || !['lobby','run','over'].includes(r.status) || (r.status === 'run' && (!r.setup || !Number.isFinite(r.turnAt))) || (r.status === 'lobby' && !Number.isFinite(r.startAt)) || (r.status === 'over' && (!r.over || (r.setup && !r.over.sum)))) { out.invalid++; finished = true; break; }
        const ctx = { ops: [] }; saveRoom(ctx, R);
        if (await store.commit(ctx.ops)) { out.updated++; finished = true; break; }
      }
      if (!finished) out.conflicts++;
    }
    return out;
  }
  // Silinmiş, kimliği tekrar kullanılmayan hesapların payı başka oyunculara aktarılmaz.
  async function markMissing(store, id, pid, now) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const R = await store.get('coop', id), r = R?.doc;
      if (!r || r.status !== 'over' || !r.credited || now < deadline(r) || !r.humans[pid] || r.done[pid] || r.forfeited?.[pid]) return false;
      if (await store.byId(Number(pid))) return false;
      (r.forfeited ||= {})[pid] = 'account-missing';
      const ctx = { ops: [] }; saveRoom(ctx, R);
      if (await store.commit(ctx.ops)) return true;
    }
    return false;
  }
  // Sunucu zamanlayıcısından çağrılabilir; istemci hesabına veya dispatch'e ihtiyaç duymaz.
  // Sürüm kontrollü atomik yazma: eşzamanlı done/sweep aynı sonucu iki kez kaydedemez.
  async function sweep(store, env, limit = 100, claim) {
    const rows = await store.query('coop', { k1: 'pending', n1max: env.now, order: 'n1', limit });
    const out = { scanned: rows.length, updated: 0, settled: 0, conflicts: 0 };
    for (const row of rows) {
      let committed = false;
      for (let attempt = 0; attempt < 4; attempt++) {
        const R = await store.get('coop', row.id);
        if (!R || pendingIndex(R.doc).k1 !== 'pending' || pendingIndex(R.doc).n1 > env.now) { committed = true; break; }
        const ctx = { ...env, store, ops: [] }, room = R.doc;
        let changed = await maybeStart(ctx, R);
        changed = timeouts(ctx, room) || changed;
        const settled = room.status === 'over' && !room.credited;
        if (settled) await settle(ctx, room);
        if (!changed && !settled) { committed = true; break; }
        saveRoom(ctx, R);
        if (await store.commit(ctx.ops)) { out.updated++; if (settled) out.settled++; committed = true; break; }
      }
      if (!committed) out.conflicts++;
    }
    out.awarded = 0; out.rewardErrors = 0; out.forfeited = 0;
    if (claim) for (const row of await store.query('coop', { k1: 'reward', n1max: env.now, order: 'n1', limit })) {
      for (const k of Object.keys(row.doc.humans)) {
        if (row.doc.done[k] || row.doc.forfeited?.[k]) continue;
        try { await claim(Number(k), row.id); out.awarded++; }
        catch (e) { if (e.code === 'done') continue; if (e.code === 'auth' && await markMissing(store, row.id, k, env.now)) out.forfeited++; else out.rewardErrors++; }
      }
    }
    return out;
  }
  const viewOf = (room, pid, from = 0) => {
    const out = { id: room.id, status: room.status, startAt: room.startAt, me: String(pid), humans: Object.entries(room.humans).map(([id, h]) => ({ id, name: h.nm, cls: h.u?.cls })), n: room.acts.length, turnAt: room.turnAt };
    if (room.status !== 'lobby') { out.acts = room.acts.slice(from).map(a => a.c); out.from = from; if (from === 0) out.setup = room.setup; out.title = `${NOBET.name} · ${room.flags?.boss ? MOBS[NOBET.boss].name : 'Parti savaşı'}`; }
    if (room.over) out.over = { winner: room.over.winner, reason: room.over.reason };
    if (room.done[pid]) out.claimed = true;
    return out;
  };
  const HANDLERS = {
    // Partinin açık odasına katıl (yoksa aç). Savaş sürerken üyeysen odaya geri döner.
    async 'coop.join'(ctx, p) {
      if (p.battle) fail('in-battle', 'Önce devam eden savaşı bitir veya terk et.');
      const { N, S, g } = await ctxOf(ctx, p);
      if (!g) fail('no-party', 'Partin bulunamadı.');
      const ik = `${p.nobet.key}:${g.id}`, I = await ctx.store.get('coopidx', ik), k = String(ctx.pid);
      let R = I ? await ctx.store.get('coop', I.doc.room) : null;
      if (R?.doc.status === 'run') {
        if (R.doc.humans[k]) {
          const changed = timeouts(ctx, R.doc);
          if (R.doc.status === 'over' && !R.doc.credited) await settle(ctx, R.doc);
          if (changed) saveRoom(ctx, R);
          return viewOf(R.doc, k);
        }
        fail('room-running', 'Partinin savaşı başladı; sonraki savaşı bekle.');
      }
      if (R?.doc.status === 'lobby' && ctx.now >= deadline(R.doc) && R.doc.humans[k]) { timeouts(ctx, R.doc); await settle(ctx, R.doc); saveRoom(ctx, R); return viewOf(R.doc, k); }
      if (R?.doc.status === 'over') {
        if (R.doc.humans[k] && !R.doc.done[k]) return viewOf(R.doc, k);
        if (!R.doc.credited) fail('room-unsettled', 'Önce partinin önceki savaş sonucu işlenmeli.');
      }
      if (g.failed) fail('party-failed', 'Partin düştü.');
      if (S.over) fail('closed', 'Nöbet bitti.');
      if (ctx.now < N.doc.start) fail('wait', 'Nöbet henüz başlamadı.');
      if (!R || R.doc.status !== 'lobby') {
        const id = `${ik}:${(I?.doc.seq || 0) + 1}`;
        R = { doc: { id, key: p.nobet.key, br: p.nobet.br, start: p.nobet.start, party: g.id, seq: (I?.doc.seq || 0) + 1, status: 'lobby', created: ctx.now, startAt: ctx.now + COOP.lobbyMs, humans: {}, setup: null, acts: [], turnAt: 0, over: null, done: {} }, ver: null };
        put(ctx, 'coopidx', ik, { room: id, seq: R.doc.seq }, I?.ver ?? null);
      }
      R.doc.humans[k] = { nm: p.name, u: heroUnit(p, mainId(p)), seen: ctx.now };
      await maybeStart(ctx, R);
      saveRoom(ctx, R);
      return viewOf(R.doc, k);
    },
    // Yoklama: lobi başlatma, zaman aşımı, yeni hamleler (from: istemcinin bildiği hamle sayısı)
    async 'coop.view'(ctx, p, { id, from } = {}) {
      const R = await load(ctx, id), room = R.doc, k = String(ctx.pid);
      if (!room.humans[k]) fail('not-member', 'Bu savaşta değildin.');
      let changed = await maybeStart(ctx, R);
      changed = timeouts(ctx, room) || changed;
      if (room.humans[k]) room.humans[k].seen = ctx.now;
      if (room.status === 'over' && !room.credited) { await settle(ctx, room); changed = true; }
      if (changed) saveRoom(ctx, R);
      return viewOf(room, k, Math.max(0, Math.min(room.acts.length, Number.isInteger(from) ? from : 0)));
    },
    // Hamle: sıra gönderenin biriminde olmalı ve hamle motorda geçerli olmalı (i: hamlenin sırası, çift gönderime karşı)
    async 'coop.act'(ctx, p, { id, i, c } = {}) {
      const R = await load(ctx, id), room = R.doc, k = String(ctx.pid);
      if (!room.humans[k]) fail('not-member', 'Bu savaşta değildin.');
      if (room.status !== 'run') fail('not-running', 'Savaş sürmüyor.');
      if (i !== room.acts.length || ctx.now >= Math.min(room.turnAt, deadline(room))) fail('stale', 'Sıra başka bir hamleye geçti.');
      const { b, r } = replayRoom(room);
      if (r.over) fail('over', 'Savaş bitti.');
      if (String(b.pending?.ctl) !== k) fail('not-your-turn', 'Sıra sende değil.');
      try { const r2 = b.advance(c); room.acts.push({ c, by: k }); if (r2.over) { room.status = 'over'; room.over = { winner: r2.over, sum: b.summary() }; } }
      catch { fail('bad-action', 'Geçersiz hamle.'); }
      room.turnAt = ctx.now + COOP.turnMs;
      if (room.status === 'over' && !room.credited) await settle(ctx, room);
      saveRoom(ctx, R);
      return { n: room.acts.length };
    },
    // Sonuç: dalga ve kayıp partiye (bir kez), hasar ve akçe katılan oyunculara; her oyuncu kendi payını bir kez alır
    async 'coop.done'(ctx, p, { id } = {}) {
      const R = await load(ctx, id), room = R.doc, k = String(ctx.pid);
      if (room.status !== 'over') timeouts(ctx, room);
      if (room.status !== 'over') fail('not-over', 'Savaş bitmedi.');
      if (!room.humans[k]) fail('not-member', 'Bu savaşta değildin.');
      if (room.done[k] || room.forfeited?.[k]) fail('done', 'Sonucu aldın.');
      const { won, res } = resultOf(room), humans = Object.keys(room.humans);
      const doc = await settle(ctx, room);
      room.done[k] = 1;
      const S = stateOf(doc, ctx.now, ctx.bots), g = partyOf(S, ctx.pid);
      saveRoom(ctx, R);
      const akce = Math.round(res.d / 40 / humans.length); p.akce += akce;
      if (won) { p.stats.wins++; }
      if (p.nobet?.key === room.key) { p.nobet.buffs = S.buffs; p.nobet.over = S.over || g?.failed ? 1 : 0; p.nobet.boss = S.bossReady ? 1 : 0; }
      return { mode: 'nobet', coop: 1, win: won, akce, xp: 0, stars: 0, loot: [], title: `${NOBET.name} · parti savaşı`, players: humans.length,
        nobet: { ...res, total: S.waves, buffs: S.buffs, won: S.won, lost: S.lost, party: g ? { name: g.name, pct: g.pct, failed: g.failed, lost: g.lost, quota: Math.round(g.quota * 10) / 10, done: Math.round(g.done * 10) / 10 } : null } };
    },
    async 'coop.leave'(ctx, p, { id } = {}) { const R = await load(ctx, id), room = R.doc, k = String(ctx.pid); if (!room.humans[k]) fail('not-member', 'Bu savaşta değildin.'); if (room.status === 'lobby' && ctx.now < deadline(room)) { delete room.humans[k]; saveRoom(ctx, R); } return { ok: 1 }; },
  };
  return { HANDLERS, sweep, reindex, closeDeadline, READ_ONLY: ['coop.view', 'coop.act', 'coop.join', 'coop.leave'] };
}
export { minuteOf };
