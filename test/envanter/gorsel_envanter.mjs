// 2B görsel varlık envanteri (Gemini üretim listesi için): koddaki kimlik → çizim eşlemelerini ve gömülü paketlerin
// GERÇEK içeriğini karşılaştırır. Yalnız okur; oyun dosyası değiştirmez. 3B savaş kapsam dışı.
// Kullanım: node --experimental-default-type=module test/envanter/gorsel_envanter.mjs oyun-son <çıktı_klasörü>
// Çıktı: <klasör>/envanter.json (bulgular) ve <klasör>/resim/ (alfa ölçümü için çıkarılmış WebP'ler; gorsel_alfa.py okur)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'), OUT = path.resolve(process.argv[3] || 'envanter'); fs.mkdirSync(path.join(OUT, 'resim'), { recursive: true });
globalThis.location = { search: '' }; globalThis.localStorage = { getItem: () => null }; globalThis.document = { documentElement: { dataset: {} } };
const imp = f => import(pathToFileURL(path.join(K, f)));
const { MOBS, ZONES } = await imp('shared/zones.js');
const { YARATIK } = await imp('js/yaratik2d.js');
const paket = {}; for (const ad of ['sancak', 'ocak', 'y1', 'y2', 'y3', 'y4', 'yb']) paket[ad] = (await imp(`js/b2d-${ad}.js`)).B;
const p26 = (await imp('js/p26-savas-png.js')).default;
paket.p26 = { 'kul-lordu': { bekleme: p26.boss_kul_lordu, portre: p26.boss_kul_lordu_p }, kadim: { bekleme: p26.boss_kadim, portre: p26.boss_kadim_p } };
const bul = []; const B = (tur, id, dosya, hata, olcu, ek = {}) => bul.push({ tur, id, dosya, hata, olcu, ...ek });
const resimler = []; const yaz = (ad, b64) => { if (!b64) return; const f = path.join(OUT, 'resim', ad.replace(/[^\w.-]/g, '_') + '.webp'); fs.writeFileSync(f, Buffer.from(b64, 'base64')); resimler.push(f); };
const PAKET_DOSYA = { halk: 'js/b2d-sancak.js + js/b2d-ocak.js', y1: 'js/b2d-y1.js', y2: 'js/b2d-y2.js', y3: 'js/b2d-y3.js', y4: 'js/b2d-y4.js', yb: 'js/b2d-yb.js', p26: 'js/p26-savas-png.js' };
// Ölçüler gömme araçlarının ve mevcut teslimlerin standardıdır (b2d-g3-gom.py başlığı): yaratık 384×384, boss 448×448, portre 128×128
const OLCU = { yaratik: '384×384 RGBA WebP (şeffaf zemin, sola bakan, ayaklar alt kenarda)', boss: '448×448 RGBA WebP (iki evre)', portre: '128×128 RGBA WebP', kahraman: 'mevcut kahraman setiyle aynı: kare RGBA WebP, mevcut 7 pozla aynı tuval ve ayak çizgisi' };

// ---- 1) Yaratık ve boss kimlikleri ----
const kullanim = {}; for (const [m, [pk, t]] of Object.entries(YARATIK)) (kullanim[pk + ':' + t] ||= []).push(m);
const bossMu = m => !!(MOBS[m].boss || MOBS[m].captain); // boyut sınıfı (448 px) için
const evreli = m => !!MOBS[m].boss; // yalnız gerçek boss'un 2. evre çizimi beklenir (kaptanlar/bölge kapıları tek evre)
const tumMob = Object.keys(MOBS);
for (const m of tumMob) {
  const M = MOBS[m], boss = bossMu(m), Y = YARATIK[m];
  const ad = M.name || m, kat = boss ? 'boss' : 'yaratik';
  if (!Y) { B(boss ? 'eksik_boss' : 'eksik_yaratik', m, '—', `2B çizimi hiç yok (${ad}); yaratik2d.js YARATIK eşlemesinde değil → savaşta 3B/prosedürel model, arayüzde eski portre`, OLCU[kat] + ' + ' + OLCU.portre, { ad, bolge: M.zone }); continue; }
  const [pk, t, renk] = Y; const P = pk === 'halk' ? paket.sancak : paket[pk]; const d = P?.[t];
  if (!d) { B('yanlis_baglanti', m, PAKET_DOSYA[pk], `eşlenen çizim '${t}' pakette YOK`, OLCU[kat], { ad }); continue; }
  for (const [k, v] of Object.entries(d)) if (typeof v === 'string' && v.length > 100) yaz(`${pk}__${t}__${k}`, v);
  const poz = ['bekleme', 'saldiri', 'vurulma'], eks = poz.filter(x => !d[x]);
  if (eks.length) B('eksik_poz', m, PAKET_DOSYA[pk] + ` → ${t}`, `eksik pozlar: ${eks.join(', ')} (savaşta bekleme pozu yerine kullanılıyor)`, boss ? OLCU.boss : OLCU.yaratik, { ad });
  if (evreli(m) && !d.bekleme2) B('eksik_poz', m, PAKET_DOSYA[pk] + ` → ${t}`, `boss 2. evre çizimi yok (bekleme2/saldiri2/vurulma2); evre geçişinde aynı çizim kalıyor`, OLCU.boss, { ad });
  else if (evreli(m) && d.bekleme2) { const e2 = ['bekleme2', 'saldiri2', 'vurulma2'].filter(x => !d[x]); if (e2.length) B('eksik_poz', m, PAKET_DOSYA[pk] + ` → ${t}`, `2. evrede eksik: ${e2.join(', ')}`, OLCU.boss, { ad }); }
  if (!d.portre) B('eksik_poz', m, PAKET_DOSYA[pk] + ` → ${t}`, 'portre (çerçeve başı) yok', OLCU.portre, { ad });
  if (renk !== 0xffffff) B('gecici_tekrar', m, PAKET_DOSYA[pk] + ` → ${t}`, `kendi çizimi yok: '${t}' çizimi renk çarpanı #${renk.toString(16).padStart(6, '0')} ile boyanıyor (paylaşan: ${kullanim[pk + ':' + t].join(', ')})`, boss ? OLCU.boss : OLCU.yaratik, { ad });
  else if (kullanim[pk + ':' + t].length > 1) B('gecici_tekrar', m, PAKET_DOSYA[pk] + ` → ${t}`, `aynı çizim renk farkı olmadan ${kullanim[pk + ':' + t].length} kimlikte: ${kullanim[pk + ':' + t].join(', ')}`, boss ? OLCU.boss : OLCU.yaratik, { ad });
}
// Kayıtlı ama hiçbir kimliğe bağlı olmayan çizimler (bilgi: kullanılmayan teslim)
for (const pk of ['y1', 'y2', 'y3', 'y4', 'yb']) for (const t of Object.keys(paket[pk])) if (!kullanim[pk + ':' + t]) B('kullanilmayan', t, PAKET_DOSYA[pk], 'pakette var ama hiçbir yaratığa bağlı değil', '—');

// ---- 2) Kahramanlar: 2 halk × 4 sınıf × 2 cinsiyet × 7 poz ----
const HPOZ = ['bekleme', 'saldiri-hazirlik', 'saldiri-vurus', 'buyu', 'vurulma', 'yere-dusus', 'zafer'];
for (const h of ['sancak', 'ocak']) for (const s of ['savasci', 'suikastci', 'buyucu', 'sifaci']) for (const g of ['erkek', 'kadin']) {
  const k = `${s}-${g}`, d = paket[h][k]; const id = `${h}/${k}`;
  if (!d) { B('eksik_karakter', id, `js/b2d-${h}.js`, 'kahraman seti yok', OLCU.kahraman); continue; }
  const eks = HPOZ.filter(p => !d[p]); if (eks.length) B('eksik_poz', id, `js/b2d-${h}.js → ${k}`, `eksik: ${eks.join(', ')}`, OLCU.kahraman);
  for (const p of HPOZ) if (d[p]) yaz(`kahraman__${h}__${k}__${p}`, d[p]);
  // birebir aynı poz baytları = yer tutucu (ör. büyü pozu yerine zafer kopyası)
  const es = {}; for (const p of HPOZ) if (d[p]) (es[d[p]] ||= []).push(p);
  for (const L of Object.values(es)) if (L.length > 1) B('gecici_tekrar', id, `js/b2d-${h}.js → ${k}`, `pozlar bayt bayt aynı (yer tutucu): ${L.join(' = ')}`, OLCU.kahraman);
}
// ---- 3) Eşya/ekipman simgeleri: her taban kimliği için tam/varyantsız boyalı simge var mı ----
const items = await imp('shared/items.js');
const E2 = {}; for (const f of ['esya2-silah', 'esya2-taki', 'esya2-zirh']) Object.assign(E2, (await imp(`js/${f}.js`)).default);
const { MAP: PNG_MAP } = await imp('js/esya-png.js');
const pngKey = b => { const P = String(b).split(':'); return P[0] === 'a' ? P.slice(0, 4).join(':') : P.slice(0, 3).join(':'); };
const tabanlar = new Set(items.allBases ? items.allBases() : []);
for (const k of ['PAPER_IDS']) if (Array.isArray(items[k])) items[k].forEach(x => tabanlar.add(x));
let esyaTam = 0;
for (const b of tabanlar) {
  const IB = items.itemBase(b); if (!IB) continue;
  if (E2[b] || E2[pngKey(b)]) { esyaTam++; continue; }
  const eski = PNG_MAP[pngKey(b)];
  B(eski ? 'gecici_tekrar_esya' : 'eksik_esya', b, eski ? 'js/esya-png.js (eski paket)' : '—', eski ? `yeni boyalı simge (esya2) yok; eski GPT Paket 2 simgesi kullanılıyor (${IB.name})` : `kendi simgesi yok; aynı türün en yakın kademesinin simgesi gösteriliyor (${IB.name}${IB.kind ? ', ' + IB.kind : ''}${IB.type ? '/' + IB.type : ''})`, '128×128 RGBA WebP (esya2 standardı)', { ad: IB.name, kind: IB.kind, type: IB.type });
}
// ---- 4) Yetenek kartları ----
const { SKILLS } = await imp('shared/skills.js');
const gsrc = fs.readFileSync(path.join(K, 'js/gorsel-png.js'), 'utf8');
const ykimlik = new Set([...gsrc.matchAll(/^"([^"]+)":"/gm)].map(m => m[1]).filter(k => Object.hasOwn(SKILLS, k)));
const oyuncuYet = Object.entries(SKILLS).filter(([id, s]) => !id.startsWith('x_') && !s.mob && !s.hidden);
for (const [id, s] of oyuncuYet) if (!ykimlik.has(id)) B('eksik_yetenek_simgesi', id, 'js/gorsel-png.js', `boyalı yetenek kartı yok (${s.name}); SVG glif gösteriliyor`, '256×256 RGBA WebP, çerçevesiz (yetenek-<kimlik>)', { ad: s.name });

// ---- 5) Alfa ölçümü için diğer gömülü görseller: eşya (esya2), karakter tam boy/yüz, NPC yüzleri, yetenek kartları ----
for (const [k, v] of Object.entries(E2)) yaz('esya__' + k, v);
const KV = (await imp('js/karakter-png-veri.js')).default; for (const [k, v] of Object.entries(KV)) yaz('karakter__' + k, v);
for (const m of gsrc.matchAll(/^"([^"]+)":"([A-Za-z0-9+/=]+)"/gm)) yaz((Object.hasOwn(SKILLS, m[1]) ? 'yetenek__' : 'gorsel__') + m[1], m[2]);
fs.writeFileSync(path.join(OUT, 'envanter.json'), JSON.stringify({ tarih: new Date().toISOString(), mobSayisi: tumMob.length, esyaTaban: tabanlar.size, esyaTam, yetenekOyuncu: oyuncuYet.length, yetenekKart: ykimlik.size, resim: resimler.length, bulgular: bul }, null, 1));
const say = {}; for (const x of bul) say[x.tur] = (say[x.tur] || 0) + 1;
console.log(JSON.stringify({ mob: tumMob.length, esyaTaban: tabanlar.size, esyaTam, yetenekOyuncu: oyuncuYet.length, yetenekKart: ykimlik.size, resim: resimler.length, say }));
