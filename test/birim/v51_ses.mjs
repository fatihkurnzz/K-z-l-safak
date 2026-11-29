// V51 ses bağlama birim testi (Opus, 29.11). node --experimental-default-type=module test/birim/v51_ses.mjs <oyun-son>
// Denetler: 18 müzik/22 ortam/48 SFX/36 NPC kaydı; her eşleme hedefi kayıtlı ve dosyası iki biçimde diskte; sahne → döngü adları
// kayıtlı; kip/bölge → müzik seçimi; ?v51ses=0 ve biçim yoksa eski adlara dönüş; sprite noktaları dosya süresi içinde;
// açılış müziği (audio/intro.*) değişmedi; ffprobe ile her çalışma zamanı dosyasının codec/bit hızı.
import { existsSync, statSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const OYUN = process.argv[2] || 'oyun-son', K = `${process.cwd()}/${OYUN}`;
let ok = 0, bad = 0; const t = (k, m) => { if (k) ok++; else { bad++; console.log('KALDI', m); } };
const kur = (q, opus = true, aac = true) => {
  globalThis.location = { search: q }; globalThis.localStorage = { getItem: () => null, setItem() {} };
  globalThis.Audio = class { canPlayType(x) { return (/opus/.test(x) && opus) || (/mp4a/.test(x) && aac) ? 'probably' : ''; } };
};
const KIP = process.argv[3] || '';
if (KIP === 'kapali' || KIP === 'aac') { // ayrı süreç: bayraklar modül yüklenirken okunur
  kur(KIP === 'kapali' ? '?v51ses=0' : '', KIP !== 'aac', true);
  const X = await import(`${K}/js/sfx.js`), A = await import(`${K}/js/audio.js`);
  const hub = X.sceneLoops({ place: 'hub', faction: 'sancak' }), sv = X.sceneLoops({ place: 'battle' });
  const r = KIP === 'kapali' ? !A.filesOn() && hub.includes('mus.tema') && sv.includes('mus.battle') : A.DOSYA_UZ.join() === '.m4a' && X.LOOPS['mus.v51.m01_elentha_baskent'].url.endsWith('.m4a');
  console.log(KIP, r ? 'GECTI' : 'KALDI', hub.join(), sv.join()); process.exit(r ? 0 : 1);
}
kur('');
const H = await import(`${K}/js/ses-v51-harita.js`);
const X = await import(`${K}/js/sfx.js`), A = await import(`${K}/js/audio.js`);
t(Object.keys(H.MUZIK).length === 18 && Object.keys(H.AMB).length === 22 && Object.keys(H.SFX).length === 48, 'sayılar 18/22/48');
t(Object.keys(H.NPC.elentha).length === 18 && Object.keys(H.NPC.kragmir).length === 18 && Object.keys(H.NPC_METIN).length === 36, 'NPC 36');
t(A.DOSYA_UZ.join() === '.ogg,.m4a', 'biçim sırası ogg,m4a ' + A.DOSYA_UZ);
const var2 = b => ['.ogg', '.m4a'].every(x => existsSync(`${K}/${b}${x}`) && statSync(`${K}/${b}${x}`).size > 1000);
// SFX ve tek müzik eşlemesi
for (const [n, id] of Object.entries(X.V51_SFX_ESLEME)) { t(A.hasSound(n), `yama ${n}`); t(!!H.SFX[id], `sfx ${id}`); }
t(new Set(Object.values(X.V51_SFX_ESLEME)).size === 44 && Object.keys(H.SFX).filter(k => !Object.values(X.V51_SFX_ESLEME).includes(k)).every(k => k.startsWith('sfx_ayak_')), 'bağlı SFX 44 (yalnız 4 ayak sesi tetikleyicisiz)');
for (const [n, id] of Object.entries(X.V51_TEK_MUZIK)) { t(A.hasSound(n), `yama ${n}`); t(var2(`audio/v51/muzik/${id}`), `dosya ${id}`); }
t(var2('audio/v51/sfx') && var2('audio/v51/npc-elentha') && var2('audio/v51/npc-kragmir'), 'sprite dosyaları iki biçimde');
// Ortam
for (const [n, id] of Object.entries(X.V51_AMB_ESLEME)) { t(A.hasLoop(n), `döngü ${n}`); t(!!H.AMB[id] && var2(`audio/v51/amb/${id}`), `amb ${id}`); }
t(Object.keys(X.V51_AMB_ESLEME).length === 22, 'ortam 22');
for (const id of Object.keys(H.MUZIK).filter(i => /^m\d/.test(i))) { t(A.hasLoop(`mus.v51.${id}`), `müzik döngüsü ${id}`); t(var2(`audio/v51/muzik/${id}`), `müzik dosyası ${id}`); }
// Sahne → döngüler
const yerler = [{ place: 'loading' }, { place: 'title' }, { place: 'hub', faction: 'sancak' }, { place: 'hub', faction: 'ocak', phase: 'night', weather: 'rain' }, { place: 'carsi', faction: 'ocak' },
  ...['han', 'ahir', 'ors', 'maden', 'klan', 'taht', 'karaborsa', 'balik'].map(tur => ({ place: 'icm', tur, faction: 'sancak' })),
  ...[undefined, 'arena', 'banner', 'siege', 'nobet', 'baskin', 'destan', 'depth', 'well', 'kule'].map(mod => ({ place: 'battle', mod, bolge: 2 })),
  { place: 'battle', bolge: 4 }, { place: 'battle', zemin: 'zkuyu' }, { place: 'boss' }, { place: 'boss', mod: 'siege' }, { place: 'result' }];
const bek = { hub: 'm01_elentha_baskent', ocakHub: 'm02_kragmir_baskent' };
for (const y of yerler) { const L = X.sceneLoops(y); for (const n of L) t(A.hasLoop(n), `${JSON.stringify(y)} → ${n} kayıtlı`); }
const m = y => X.sceneLoops(y).find(n => n.startsWith('mus.'));
t(m({ place: 'hub', faction: 'sancak' }) === 'mus.v51.' + bek.hub && m({ place: 'hub', faction: 'ocak' }) === 'mus.v51.' + bek.ocakHub, 'başkent müzikleri halka göre');
t(m({ place: 'loading' }) === 'mus.intro', 'yükleme = özgün açılış');
t(m({ place: 'icm', tur: 'han', faction: 'ocak' }) === 'mus.v51.m14_han', 'han müziği');
t(m({ place: 'battle', mod: 'arena' }) === 'mus.v51.m09_pvp_arena' && m({ place: 'battle', mod: 'siege' }) === 'mus.v51.m11_hisar_kusatma' && m({ place: 'battle', mod: 'nobet' }) === 'mus.v51.m12_kristal_nobeti', 'kip müzikleri');
t(m({ place: 'battle', bolge: 1 }) === 'mus.v51.m05_pve_farm' && m({ place: 'battle', bolge: 4 }) === 'mus.v51.m04_acik_dunya_karanlik' && m({ place: 'battle', zemin: 'zkule' }) === 'mus.v51.m06_zindan', 'bölge/zindan müzikleri');
t(m({ place: 'boss' }) === 'mus.v51.m07_boss' && m({ place: 'boss', mod: 'baskin' }) === 'mus.v51.m08_dunya_baskini', 'boss müzikleri');
const kullanilan = new Set(yerler.map(m).filter(Boolean));
for (const id of Object.keys(H.MUZIK).filter(i => /^m\d/.test(i))) t(kullanilan.has('mus.v51.' + id), `müzik ${id} bir sahnede çalıyor`);
// Yedek: ?v51ses=0 → eski adlar; Opus yoksa yalnız m4a (ayrı süreçler)
for (const k of ['kapali', 'aac']) { let r = true; try { console.log(execFileSync(process.execPath, ['--experimental-default-type=module', process.argv[1], OYUN, k]).toString().trim()); } catch (e) { r = false; console.log(String(e.stdout)); } t(r, `yedek kip ${k}`); }
// Sprite noktaları dosya süresi içinde
const sure = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
const ss = sure(`${K}/audio/v51/sfx.ogg`); t(Object.values(H.SFX).every(([b, d]) => b > 0 && b + d < ss), `SFX noktaları ${ss}s içinde`);
for (const h of ['elentha', 'kragmir']) { const s2 = sure(`${K}/audio/v51/npc-${h}.ogg`); t(Object.values(H.NPC[h]).every(([b, d]) => b > 0 && b + d < s2 && d > 1), `NPC ${h} noktaları`); }
// Codec / bit hızı
const pr = f => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_name,channels,sample_rate:format=bit_rate', '-of', 'json', f]).toString();
for (const id of Object.keys(H.MUZIK)) {
  const o = JSON.parse(pr(`${K}/audio/v51/muzik/${id}.ogg`)), a = JSON.parse(pr(`${K}/audio/v51/muzik/${id}.m4a`));
  t(o.streams[0].codec_name === 'opus' && +o.format.bit_rate < 45000, `${id}.ogg opus ~32k (${o.format.bit_rate})`);
  t(a.streams[0].codec_name === 'aac' && +a.format.bit_rate < 80000, `${id}.m4a aac ~64k (${a.format.bit_rate})`);
}
// Açılış müziği değişmedi (kullanıcı kararının dosyaları)
const sha = f => createHash('sha256').update(readFileSync(`${K}/${f}`)).digest('hex');
t(sha('audio/intro.mp3') === 'e4faf0703861fc3428ce82d62a425b45f0bc03efe86baba0aee2710156cb64ce' && sha('audio/intro.ogg') === 'de50b1ccb14b2957908bca365dff6dd1f70fe74cf3d5f25197404fdf83c4f604', 'audio/intro.* aynı');
console.log(`${ok} geçti, ${bad} kaldı`);
process.exit(bad ? 1 : 0);
