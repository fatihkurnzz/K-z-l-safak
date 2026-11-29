// Yapay oyuncular: meydan rakibi, Sancak Savaşı müttefiki/rakibi, kuşatma muhafızı, klan üyesi ve deneme sürümünün "dünyası".
// Sürüm 12: her yapay oyuncu, gerçek oyuncu gibi tek karakterdir (sınıfı tohumdan; botLook'taki fotoğrafla aynı sınıf).
// Gerçek bir hesapla aynı kurallardan geçer (seviye, puan dağılımı, kademe eşyası), yani hileli stat yoktur.
import { botRank } from './rutbe.js';
import { newPlayer } from './state.js';
import { CLASS_KEYS, TREE_MAX } from './content.js';
import { SKILLS } from './skills.js';
import { tierForLevel, ARMOR_SLOTS, minPlus, maxPlusOf, itemBase, equipSlots, rqOf, meetsRq, gradeOf } from './items.js';
import { partyUnits, partyPower, itemLevel, statPointsTotal, skillPointsTotal, unlockedSkills, LOADOUT_ACTIVES, bestLoadout, PATH_KIT, statTotals } from './hero.js';
import { rng, pickFrom } from './rng.js';
import { PATH, pathsOf, pathOf, specTrees } from './paths.js';

const BUILD = {
  warrior: { stats: ['str', 'str', 'vit'], trees: ['hucum', 'siper', 'ofke'], w: ['w:sword', 'w:shield'] },
  rogue:   { stats: ['dex', 'dex', 'vit'], trees: ['hancer', 'yay', 'iz'], w: ['w:dagger', 'w:dagger'] },
  priest:  { stats: ['int', 'vit', 'str'], trees: ['sifa', 'kutsama', 'lanet'], first: ['kutsama', 'lanet'], w: ['w:mace', 'w:shield'] }, // first: tek başına salt şifa ağacı savaşı bitiremez (ilk ağaç vuran ağaçlardan)
  mage:    { stats: ['mp', 'mp', 'int'], trees: ['ates', 'buz', 'yildirim'], w: ['w:staff'] },
};
export { PATH_KIT };
// Kahramanın düzenini kurar: yolu varsa kit önceliğiyle, yoksa eskisi gibi ağacın en ileri üç aktifi ve ilk pasifi.
// Gerçek hesapla aynı kuraldan geçer: yalnızca açık yetenekler (unlockedSkills) düzene girer.
// Solo PvP has no monster targets or other allies. Keep the original group/PvE kit unchanged.
export const soloPvpSkill = s => s?.type === 'active' && !s.pve && s.target !== 'dead' && !s.fx.some(f => f.k === 'guard');
export function botLoadout(p, id, mode = 'default') {
  const h = p.heroes[id], L = bestLoadout(p, id);
  h.act = L.act; h.pas = L.pas; h.ppas = L.ppas;
  if (mode !== 'pvpSolo') return;
  const available = unlockedSkills(p, id).map(k => SKILLS[k]).filter(soloPvpSkill);
  const hits = s => s.fx.some(f => f.k === 'dmg' || f.k === 'det');
  const score = s => s.fx.filter(f => f.k === 'dmg').reduce((a, f) => a + (f.m || 0) * (f.hits || 1), 0) / (1 + (s.cd || 0) * .15);
  const ranked = available.filter(hits).sort((a, b) => score(b) - score(a) || a.id.localeCompare(b.id));
  h.act = h.act.filter(k => available.some(s => s.id === k));
  for (const s of [...ranked, ...available]) if (h.act.length < LOADOUT_ACTIVES && !h.act.includes(s.id)) h.act.push(s.id);
  // Keep at least two direct/trigger attacks where unlocked, without dropping a healer's only heal.
  const healing = s => s.fx.some(f => f.k === 'heal');
  for (const s of ranked) {
    if (h.act.filter(k => hits(SKILLS[k])).length >= 2) break;
    if (h.act.includes(s.id)) continue;
    const healCount = h.act.filter(k => healing(SKILLS[k])).length;
    const i = h.act.findLastIndex(k => !hits(SKILLS[k]) && (!healing(SKILLS[k]) || healCount > 1));
    if (i >= 0) h.act[i] = s.id;
  }
}
// Redistribute only existing allocated points; reserve requirements of all already-equipped items.
function fitRequirements(p, h, it) {
  const required = {};
  for (const item of [...Object.values(h.eq).map(id => p.items.find(x => x.id === id)), it]) {
    for (const [k, v] of Object.entries(rqOf(item) || {})) required[k] = Math.max(required[k] || 0, v);
  }
  const old = { ...h.pts }, T = statTotals(p, 'h0');
  for (const [k, v] of Object.entries(required)) {
    let need = Math.max(0, v - (T[k] || 0));
    for (const donor of Object.keys(h.pts)) {
      if (donor === k) continue;
      const move = Math.min(need, h.pts[donor] || 0, Math.max(0, (T[donor] || 0) - (required[donor] || 0)));
      if (!move) continue;
      h.pts[donor] -= move; h.pts[k] = (h.pts[k] || 0) + move; T[donor] -= move; T[k] = (T[k] || 0) + move; need -= move;
    }
    if (need) { h.pts = old; return false; }
  }
  return true;
}

const N1 = ['Kara', 'Boz', 'Ak', 'Demir', 'Yaman', 'Gök', 'Kızıl', 'Deli', 'Koca', 'Tunç', 'Çelik', 'Yalın', 'Sarp', 'Alp', 'Uzun'];
const N2 = ['Kurt', 'Şahin', 'Bora', 'Tekin', 'Yürek', 'Bilek', 'Doğan', 'Ozan', 'Timur', 'Kaya', 'Pusat', 'Alaz', 'Ayaz', 'Tuğ', 'Erdem'];
export const botName = rand => pickFrom(rand, N1) + pickFrom(rand, N2);
// Ad bir yapay oyuncu adıyla çakışıyor mu (karakter adı teklik denetimi, account.js)
const BOT_NAMES = new Set(N1.flatMap(a => N2.map(b => (a + b).toLocaleLowerCase('tr-TR'))));
export const isBotName = name => BOT_NAMES.has(String(name).trim().toLocaleLowerCase('tr-TR'));
// Yapay oyuncunun sınıfı: tohumdan (botLook fotoğrafıyla aynı)
export const botClass = seed => CLASS_KEYS[(seed >>> 0) % CLASS_KEYS.length];
const C1 = ['Bozkurt', 'Demir', 'Kor', 'Ayaz', 'Tuğ', 'Yalın', 'Kutlu', 'Sarp'], C2 = ['Ocağı', 'Sancağı', 'Akıncıları', 'Erleri', 'Boyu', 'Yoldaşları'];
export const botClanName = rand => pickFrom(rand, C1) + ' ' + pickFrom(rand, C2);

// quality 0..1: eşya doluluğu, kalitesi ve artısı
export function botPlayer(seed, lvl, quality, faction, mode = 'default') {
  quality = Number.isFinite(quality) ? Math.max(0, Math.min(1, quality)) : 0.5;
  const rand = rng(seed >>> 0), prand = rng((seed ^ 0x5a17c0de) >>> 0); // yol seçimi ayrı akıştan: öbür seçimlerin zar sırası değişmez
  const p = newPlayer({ name: botName(rand), faction: faction || (rand() < 0.5 ? 'ocak' : 'sancak'), cls: botClass(seed) }, 0);
  p.lvl = Math.max(1, Math.min(65, Math.round(lvl))); p.bot = true; p.items = [];
  const tier = tierForLevel(p.lvl), g = quality > 0.4 ? 1 : 0, plus = Math.min(8, Math.floor(quality * 8)), fill = 0.35 + 0.65 * quality;
  for (const c of [p.heroes.h0.cls]) {
    const h = p.heroes.h0, B = BUILD[c];
    h.eq = {};
    const n = statPointsTotal(p.lvl);
    B.stats.forEach((s, i) => { h.pts[s] = (h.pts[s] || 0) + Math.floor(n / 3) + (i < n % 3 ? 1 : 0); });
    // Uzmanlık yolu: seçilebildiği seviyeden sonra her yapay kahraman sınıfının iki yolundan birindedir; puanlar önce
    // uzmanlığın ağacına, artanı ortak ağaca (paths.js specTrees)
    if (p.lvl >= PATH.level) { const ps = pathsOf(c); h.path = ps[Math.floor(prand() * ps.length)]; h.pn = 1; }
    const sp = skillPointsTotal(p.lvl), [t2, t1] = specTrees(c, h.path || null);
    h.tree = {}; if (t1 && sp) h.tree[t1] = Math.min(TREE_MAX, sp); const rest = t1 ? sp - Math.min(TREE_MAX, sp) : sp; if (rest > 0) h.tree[t2] = Math.min(TREE_MAX, rest);
    botLoadout(p, 'h0', mode);
    const put = (slot, prefix, suffix = '') => {
      for (let t = tier; t >= 0; t--) {
        const b = `${prefix}:${t}${suffix}`, base = itemBase(b);
        if (!base) continue;
        for (let v = Math.min(maxPlusOf({ b }), Math.max(plus, minPlus(b))); v >= minPlus(b); v--) {
          const it = { id: p.nextItem, b, g: gradeOf(b, g), p: v };
          if (!equipSlots(it, c, p.lvl).includes(slot)) continue;
          if (slot === 'wl' && itemBase(p.items.find(x => x.id === h.eq.wr)?.b || '')?.hands === 2) return;
          if (!fitRequirements(p, h, it)) continue;
          p.nextItem++; p.items.push(it); h.eq[slot] = it.id; return;
        }
      }
    };
    // Armour and jewellery first: their legal stat contributions can satisfy weapon requirements.
    for (const s of ARMOR_SLOTS) if (rand() < fill) put(s, `a:${c}`, `:${s}`);
    const ml = c === 'mage' && h.path ? (h.path === 'alaz' ? 'kor' : 'simsek') : null;
    for (const [slot, j] of [['ear1', 'ear'], ['ear2', 'ear'], ['neck', 'neck'], ['ring1', 'ring'], ['ring2', 'ring'], ['belt', 'belt']]) if (rand() < fill) put(slot, `j:${ml && j !== 'belt' ? `${ml}_${j}` : j}`);
    const W = (h.path && PATH_KIT[h.path].w) || B.w;
    put('wr', W[0]); if (W[1]) put('wl', W[1]);

  }
  return p;
}
export function botParty(seed, lvl, quality, faction, mode = 'default') {
  const p = botPlayer(seed, lvl, quality, faction, mode);
  return { id: `bot:${seed >>> 0}:${p.lvl}:${Math.round(quality * 100)}`, name: p.name, faction: p.faction, lvl: p.lvl, power: partyPower(p), il: itemLevel(p), units: partyUnits(p), bot: true };
}

// Yapay oyuncu kimliği (bot:tohum:seviye:kalite) → aynı parti yeniden üretilir (oyuncu kartı, özel mesaj)
export const isBot = id => typeof id === 'string' && id.startsWith('bot:');
// Tohumdan türeyen kısa kimlik (parti kurmadan): botFromId'nin vereceği ad ve tarafla aynıdır
export function botBrief(seed) { const rand = rng(seed >>> 0); return { name: botName(rand), faction: rand() < 0.5 ? 'ocak' : 'sancak' }; }
// Yapay oyuncunun profil fotoğrafı ve (dünya tek tip görünmesin diye bir kısmında) üyelik kademesi: kimlikten türetilir
export function botLook(id) { const [, sd, lv] = String(id).split(':'), seed = +sd || 0; return { av: 'h:' + CLASS_KEYS[seed % CLASS_KEYS.length], tier: seed % 5 === 0 ? 1 + (seed >>> 3) % 3 : 0, rk: botRank(+lv || 20) }; }
export function botFromId(id, mode = 'default') {
  const [, seed, lvl, q] = String(id).split(':').map(Number);
  if (!Number.isFinite(seed)) return null;
  return botParty(seed, lvl || 20, (Number.isFinite(q) ? q : 50) / 100, undefined, mode);
}
// Yapay oyuncuların sohbet cümleleri (deneme sürümünde sohbet boş kalmasın)
export const BOT_LINES = [
  'Selam millet', 'Ova Beyi bugün kime eşsiz düşürdü?', '+7 basan var mı, elinizi öpeyim', 'Kül Geçidi 15 çok sert vuruyor',
  'Pazarda Nadir yüzük arıyorum', 'Klanımıza alım var, seviye 30 üstü', 'Avcı Seferi 8. dalgada yine kaldım', 'Usta taşı kaça gidiyor şu an?',
  'Akın birazdan açılıyor', 'Kızıl Bahar Meydanı yaratıkları rahipsiz geçilmiyor', 'Çarktan eşsiz çıktı sonunda!', 'Meydanda Şampiyon ligine çıkan var mı',
  'Elentha bu hafta seferi alır', 'Kragmir geri adım atmaz', 'Maden gece boyu iyi biriktirmiş', 'Sisli Çukur 20 için ateş büyücüsü şart',
  'iyi oyunlar herkese', 'Su verilmiş kılıç fark ediyor gerçekten', 'Tepegöz avına 5 dk kala', 'Yeraltı Ocağı 25. kat Boss zor mu?',
];
export const BOT_REPLIES = ['Selam! Şu an savaştayım, sonra yazarım.', 'Eyvallah, kolay gelsin.', 'Pazara bak, orada var.', 'Klanda konuşalım mı?', 'Meydanda görüşürüz.'];
