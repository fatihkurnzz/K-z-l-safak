// P35-05: Dipsiz Kuyu'nun kimliği ve ödül kuralı korunur; yalnız rota kurulumu değişir.
import { GAME, UNLOCK } from './content.js';
import { MOBS, zoneForLevel, zoneNormals, mobUnit } from './zones.js';
import { RULES } from './rules.js';
import { rng, pickFrom } from './rng.js';
import { fail } from './util.js';
export const AVCI_VERSION = 2;
export const AVCI_DEFAULT = Object.freeze([0, 0, 0]);
const levelAt = (lvl, i) => Math.min(GAME.maxLevel, Math.max(1, lvl - 3 + i));
const phaseAt = i => i < 3 ? 0 : i < 5 ? 1 : 2;
export function avciRoute(route = AVCI_DEFAULT) {
  if (!Array.isArray(route) || route.length !== 3 || ![0,1,2].every(i => route[i] === 0 || route[i] === 1)) fail('bad-avci-route', 'Üç geçerli av rotası seç.');
  return [...route];
}
function poolAt(lvl, i, branch) {
  const pool = [...new Set(zoneNormals(zoneForLevel(levelAt(lvl, i))))].filter(id => MOBS[id] && !MOBS[id].boss && !MOBS[id].tut && !MOBS[id].captain);
  const mid = Math.ceil(pool.length / 2);
  const list = branch ? pool.slice(mid) : pool.slice(0, mid);
  if (!list.length) fail('bad-avci-pool');
  return list;
}
export function avciPreview(lvl, phase, branch) {
  if (!Number.isInteger(lvl) || lvl < UNLOCK.well || lvl > GAME.maxLevel || ![0,1,2].includes(phase) || ![0,1].includes(branch)) return [];
  const ids = new Set();
  for (let i=0;i<RULES.well.waves;i++) if (phaseAt(i) === phase) for (const id of poolAt(lvl,i,branch)) ids.add(id);
  if (lvl === GAME.maxLevel && phase === 0 && branch === 1) ids.add('stegodon');
  return [...ids].map(id => ({id, name:MOBS[id].name, weak:MOBS[id].weak || null}));
}
export function avciPlan(lvl, route, seed) {
  if (!Number.isInteger(lvl) || lvl < UNLOCK.well || lvl > GAME.maxLevel || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) fail('bad-avci-plan');
  const R=avciRoute(route), rand=rng(seed);
  return Array.from({length:RULES.well.waves},(_,i)=>{
    const lv=levelAt(lvl,i), pool=poolAt(lvl,i,R[phaseAt(i)]);
    return Array.from({length:4},(_,j)=>{
      const id=pickFrom(rand,pool);
      return mobUnit(lvl===GAME.maxLevel && R[0]===1 && i===0 && j===0 ? 'stegodon' : id,lv,j<(i>=5?2:1)?'e':'n');
    });
  });
}

// Sefer içi yerel kaptan; kimlik ve ödül rank/xr değişmez.
export function avciFinalCaptain(waves) {
  return waves.map((wave, i) => {
    if (i !== waves.length - 1) return wave;
    const leader = wave.findIndex(u => u.elite && !u.boss && !u.captain);
    if (leader < 0) fail('bad-avci-final');
    return wave.map((u, j) => j !== leader ? u : { ...u,
      name: `Av Kaptanı: ${MOBS[u.mob].name}`, captain: true,
      maxHp: Math.max(1, Math.round(u.maxHp * 1.60)),
      atk: Math.round(u.atk * 1.15), mag: Math.round(u.mag * 1.15),
      ccRes: Math.max(u.ccRes || 0, 0.4), focus: 0.6,
    });
  });
}

// Görsel sonuç sınıfı: ödül ve görev başarı bayrağından bağımsızdır.
export function avciResultKind(cleared) {
  if (!Number.isInteger(cleared) || cleared < 0 || cleared > RULES.well.waves) return null;
  return cleared === RULES.well.waves ? 'zafer' : cleared > 0 ? 'kismi' : 'maglubiyet';
}
