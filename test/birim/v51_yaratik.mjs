// V51 yaratık bağlama birim testi (Opus, 29.11). node --experimental-default-type=module test/birim/v51_yaratik.mjs <oyun-son>
// Denetler: (1) YARATIK tablosundaki her tür gerçek bir paket anahtarına ve bekleme pozuna çözülür; (2) 39 özgün tür kendi
// b2d-o* anahtarına, renk çarpanı olmadan bağlı ve 4 pozu (ejderlerde 7) var; (3) eski ortak anahtarlar duruyor ve başka türler
// onları kullanmaya devam ediyor; (4) 37 düzeltme alanı rapordaki yeni SHA-256 ile paketlerde; (5) P26 bağdaştırıcısı kadim/kul-lordu
// için saldırı/vurulma/2. evre pozlarını veriyor; (6) ?v51y=0 eski geçici eşlemeye döner; (7) bestiary'deki her tür 2B çizime çözülüyor.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const OYUN = process.argv[2] || 'oyun-son';
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
const kur = (q, ls = {}) => { globalThis.location = { search: q }; globalThis.localStorage = { getItem: k => ls[k] ?? null };
  globalThis.document = { documentElement: { dataset: { faction: 'ocak' }, classList: { contains: () => false } }, querySelectorAll: () => [] }; };
kur('');
const Y = await import(`${process.cwd()}/${OYUN}/js/yaratik2d.js?a`);
const pk = {}; const P = async a => (pk[a] ||= (await import(`${process.cwd()}/${OYUN}/js/b2d-${a}.js`)).B);
const V51 = `lycan loup_garou man_eating_tarantula machairodus troll_shaman troll_witch_doctor half_troll_warrior troll_captain half_troll_captain
 centaur_sniper twin_ape stegodon specter phantom shadow red_ghost wandering_spectre shadow_spectre mana_spectre mage_ghost wandering_knight_ghost
 dark_soldier black_guard doom_soldier shade_knight shadow_knight dread_knight doom_knight revenge_knight death_wizard screamer lamentation death_mare
 dread_mare nightmare red_dragon_hatchling red_dragon bone_dragon gold_dragon`.trim().split(/\s+/);
t(V51.length === 39, 'özgün tür sayısı 39');
const webp = b => typeof b === 'string' && Buffer.from(b.slice(0, 24), 'base64').toString('latin1').startsWith('RIFF') && Buffer.from(b.slice(0, 24), 'base64').toString('latin1').slice(8, 12) === 'WEBP';
// (1)
let n = 0;
for (const [id, [ad, an]] of Object.entries(Y.YARATIK)) {
  if (ad === 'p26') continue; const B = await P(ad === 'halk' ? 'ocak' : ad); n++;
  t(B[an] && webp(B[an].bekleme), `${id} → ${ad}/${an} bekleme`);
}
// (2)
for (const id of V51) {
  const e = Y.YARATIK[id]; t(e && /^o[1-4b]$/.test(e[0]) && e[1] === id && e[2] === 0xffffff, `${id} özgün eşleme ${e}`);
  const d = (await P(e[0]))[id]; const poz = ['bekleme', 'saldiri', 'vurulma', 'portre', ...(e[0] === 'ob' ? ['bekleme2', 'saldiri2', 'vurulma2'] : [])];
  for (const p of poz) t(d && webp(d[p]), `${id}.${p}`);
}
// (3) ortak anahtarlar korunuyor
for (const [a, an, kullanan] of [['y4', 'kul-muhafizi', '(yalnız ?v51y=0)'], ['yb', 'dragon_fire', 'red_dragon'], ['y4', 'yas-ruhu', 'wraith'], ['y3', 'trol', 'troll'], ['y4', 'kara-sovalye', 'dark_knight'], ['yb', 'dragon_ice', 'blue_dragon'], ['yb', 'dragon_shadow', 'dark_dragon']]) {
  t(webp((await P(a))[an]?.bekleme), `ortak anahtar ${a}/${an} duruyor`);
  const diger = Object.entries(Y.YARATIK).filter(([i, v]) => v[0] === a && v[1] === an).map(([i]) => i);
  t(['dragon_fire', 'kul-muhafizi'].includes(an) ? true : diger.length > 0, `${a}/${an} hâlâ kullanılıyor: ${diger.join(',')}`);
}
// (4) düzeltmeler
const R = JSON.parse(readFileSync(`${OYUN}/_tasarim/v51-teknik/b2d_gom_raporu.json`, 'utf8'));
const sha = s => createHash('sha256').update(s).digest('hex');
const p26 = (await import(`${process.cwd()}/${OYUN}/js/p26-savas-png.js`)).default;
for (const d of R.duzeltmeler) {
  let v; if (d.js.endsWith('p26-savas-png.js')) v = p26[d.alan]; else { const [an, p] = d.alan.split(/\.(?=[^.]+$)/); v = (await P(d.js.match(/b2d-(\w+)\.js/)[1]))[an]?.[p]; }
  t(v && sha(v) === d.yeni_sha256 && d.eski_sha256 !== d.yeni_sha256, `düzeltme ${d.js} ${d.alan}`);
}
t(R.duzeltmeler.length === 37 && R.atlanan.length === 2, `düzeltme 37 + atlanan 2 (${R.duzeltmeler.length}/${R.atlanan.length})`);
// (5) P26 bağdaştırıcı
await Y.p26Paket(); await Y.paket('p26'); const H = Y.HAZIR.p26;
for (const k of ['kul-lordu', 'kadim']) for (const p of ['bekleme', 'saldiri', 'vurulma', 'bekleme2', 'saldiri2', 'vurulma2', 'portre']) t(webp(H?.[k]?.[p]), `p26 ${k}.${p}`);
// (6) kapatma bayrağı
kur('?v51y=0');
const Y0 = await import(`${process.cwd()}/${OYUN}/js/yaratik2d.js?b`);
t(Y0.YARATIK.black_guard[0] === 'y4' && Y0.YARATIK.black_guard[1] === 'kul-muhafizi' && Y0.YARATIK.gold_dragon[1] === 'dragon_lightning', '?v51y=0 eski eşleme');
// (7) bestiary kapsamı
const BE = await import(`${process.cwd()}/${OYUN}/shared/bestiary.js`);
const liste = [...BE.FAMILIES.flatMap(f => [...f.m.map(x => x[0]), ...(f.gate ? [f.gate[0]] : [])]), ...BE.WORLD_BOSSES.map(x => x[0]), ...BE.FOREST_MOBS];
const eksik = liste.filter(id => !Y.YARATIK[id]);
console.log('bestiary tür', liste.length, 'çizimsiz', eksik.length, eksik.join(' '));
t(liste.length > 100 && eksik.length === 0, 'bestiary her tür 2B');
console.log(`YARATIK ${n} kayıt; ${ok} geçti, ${bad} kaldı`);
process.exit(bad ? 1 : 0);
