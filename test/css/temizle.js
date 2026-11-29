// K-08 !important temizliği — kanıta dayalı. Alt komutlar:
//   node test/css/temizle.js hazirla <css_dosyası> <iş_klasörü>     → aday listesi + "tümü kaldırılmış" deneme CSS'i + eşleşme seçicileri
//   node test/css/temizle.js karar   <css_dosyası> <iş_klasörü>     → temel/gürültü/deneme anlık görüntülerini karşılaştırır, gerekenleri geri koyar,
//                                                                    son CSS'i <iş>/son.css yazar (oyun dosyasına anlik doğrulamadan sonra kopyalanır)
// Kural: :hover/:active/:focus durumlu, ölçülemeyen özellikli (transition, cursor…) ve @keyframes içindeki bildirimler KORUNUR.
// Anlık görüntü yapılandırmaları (anlik.js): iki halk × 880×406, 667×375, 1180×820. Temel çekimler: <iş>/../taban/<cfg>.json (+ _2 gürültü).
const fs = require('fs'), path = require('path'), postcss = require('postcss');
const [, , kip, css, is] = process.argv; fs.mkdirSync(is, { recursive: true });
const OLCULEN = new Set(['display', 'position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'font-size', 'font-weight', 'font-family', 'line-height', 'color', 'background-color', 'background-image', 'background-size', 'background-position', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-top-color', 'border-image-source', 'border-image-slice', 'border-image-width', 'border-radius', 'box-shadow', 'opacity', 'visibility', 'z-index', 'transform', 'filter', 'flex-grow', 'flex-shrink', 'flex-basis', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content', 'grid-template-columns', 'column-gap', 'row-gap', 'text-align', 'white-space', 'overflow-x', 'overflow-y', 'text-shadow', 'letter-spacing', 'text-transform', 'clip-path', 'content', 'inset', 'object-fit', 'pointer-events', 'mask-image', '-webkit-mask-image', 'aspect-ratio', 'order', 'text-overflow', 'font-style', 'gap']);
const KISA = { margin: ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'], padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'],
  'border-width': ['border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width'], border: ['border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-top-color'],
  'border-top': ['border-top-width', 'border-top-color'], 'border-bottom': ['border-bottom-width'], 'border-left': ['border-left-width'], 'border-right': ['border-right-width'], 'border-color': ['border-top-color'],
  'border-image': ['border-image-source', 'border-image-slice', 'border-image-width'], background: ['background-color', 'background-image', 'background-size', 'background-position'],
  font: ['font-size', 'font-weight', 'font-family', 'line-height', 'font-style'], inset: ['top', 'left', 'right', 'bottom', 'inset'], flex: ['flex-grow', 'flex-shrink', 'flex-basis'],
  overflow: ['overflow-x', 'overflow-y'], mask: ['mask-image', '-webkit-mask-image'], '-webkit-mask': ['-webkit-mask-image'], 'place-items': ['align-items'], 'flex-flow': ['flex-direction', 'flex-wrap'],
  'grid-template': ['grid-template-columns'], 'border-radius': ['border-radius'] };
// Rastgele/zamana bağlı içerikli ekranlar (ilan listesi, canlı sayaçlar): yalnız iki temel çekim arasında da değişen anahtarlar
// zaten düşülüyor; pazar ilan listesi her çekimde farklı öğe sayısı ürettiği için bütünüyle gürültü sayılır.
const GURULTU = new Set((process.env.GURULTU || '').split(',').filter(Boolean));
const uzun = p => KISA[p] || [p];
const olculur = p => uzun(p).every(x => OLCULEN.has(x));
const DURUM = /:(hover|active|focus|focus-visible|focus-within|checked|visited)\b/;
const sadeSec = s => s.replace(/::?(before|after|placeholder|-webkit-[\w-]+|selection|marker)\b/g, '').replace(/:(hover|active|focus-visible|focus-within|focus)\b/g, '').trim() || '*';
function adaylar(kok) { const L = []; let i = 0;
  kok.walkDecls(d => { if (!d.important) return; const r = d.parent; const sel = r.selector; const inKey = r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name);
    const pseudo = /::?(before|after)\b/.exec(sel || '')?.[1]; const tutulur = !sel || inKey || DURUM.test(sel) || !olculur(d.prop);
    L.push({ i: i++, d, prop: d.prop, sel, pseudo, tutulur, parcalar: sel ? postcss.list.comma(sel) : [] }); }); return L; }
if (kip === 'hazirla') {
  const kok = postcss.parse(fs.readFileSync(css, 'utf8')); const L = adaylar(kok);
  const secler = []; const secIdx = {}; for (const a of L) for (const p of a.parcalar) { const s = sadeSec(p); if (!(s in secIdx)) { secIdx[s] = secler.length; secler.push(s); } }
  for (const a of L) if (!a.tutulur) a.d.important = false;
  fs.writeFileSync(path.join(is, 'deneme.css'), kok.toString()); fs.writeFileSync(path.join(is, 'secler.json'), JSON.stringify(secler));
  fs.writeFileSync(path.join(is, 'adaylar.json'), JSON.stringify(L.map(a => ({ i: a.i, prop: a.prop, sel: a.sel, pseudo: a.pseudo, tutulur: a.tutulur, sec: a.parcalar.map(p => secIdx[sadeSec(p)]) }))));
  console.log(JSON.stringify({ toplam: L.length, aday: L.filter(a => !a.tutulur).length, tutulan: L.filter(a => a.tutulur).length }));
}
if (kip === 'karar') {
  const A = JSON.parse(fs.readFileSync(path.join(is, 'adaylar.json'))); const taban = process.env.TABAN || path.join(is, '..', '..', 'taban');
  const gerekli = new Set(fs.existsSync(path.join(is, 'gerekli.json')) ? JSON.parse(fs.readFileSync(path.join(is, 'gerekli.json'))) : []);
  let fark = 0; const ayr = [];
  const dosyalar = fs.readdirSync(is).filter(x => /^d_.*\.json$/.test(x));
  if (dosyalar.length < 6) { console.error('EKSİK ÇEKİM: ' + dosyalar.length + '/6 — karar verilmez'); process.exit(2); }
  for (const f of dosyalar) {
    const cfg = f.slice(2, -5), D = JSON.parse(fs.readFileSync(path.join(is, f))), T = JSON.parse(fs.readFileSync(path.join(taban, cfg + '.json'))), T2 = JSON.parse(fs.readFileSync(path.join(taban, cfg + '_2.json')));
    const kf = path.join(is, 'k_' + cfg + '.json'), K = fs.existsSync(kf) ? JSON.parse(fs.readFileSync(kf)) : null; // aynı anda orijinal CSS'le kontrol çekimi
    // eşleşme: seçici indeksi → [ekran§yol]
    const es = {}; for (const [si, L] of Object.entries(D.eslesme)) es[si] = new Set(L);
    for (const e in T.ekran) for (const k in T.ekran[e]) {
      const t = T.ekran[e][k], d = D.ekran[e]?.[k]; if (d === undefined || d === t || T2.ekran[e]?.[k] !== t || GURULTU.has(e)) continue;
      if (K && K.ekran[e]?.[k] !== t) continue; // kontrol çekimi de tabandan farklı: zamana bağlı gürültü // eksik ya da gürültülü anahtar sayılmaz
      const tv = Object.fromEntries(t.split('|').map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)])), dv = Object.fromEntries(d.split('|').map(x => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)]));
      if (tv.metin !== dv.metin) continue; // metni değişmiş öğe (saat, geri sayım, rastgele içerik): fark içerikten, CSS'ten değil
      const deg = Object.keys(tv).filter(p => p !== 'metin' && tv[p] !== dv[p]); if (!deg.length) continue; fark++;
      const [yol, ps] = k.split('::'), anahtar = e + '§' + yol;
      let bulundu = false;
      for (const a of A) { if (a.tutulur || gerekli.has(a.i)) continue; if ((a.pseudo || '') !== (ps || '')) continue;
        if (!uzun(a.prop).some(x => deg.includes(x))) continue;
        if (a.sec.some(si => es[si]?.has(anahtar))) { gerekli.add(a.i); bulundu = true; } }
      if (!bulundu) ayr.push(cfg + ' ' + anahtar + (ps ? '::' + ps : '') + ' ' + deg.join(','));
    }
  }
  fs.writeFileSync(path.join(is, 'gerekli.json'), JSON.stringify([...gerekli]));
  const kok = postcss.parse(fs.readFileSync(css, 'utf8')); const L = adaylar(kok); let kald = 0;
  for (const a of L) if (!a.tutulur && !gerekli.has(a.i)) { a.d.important = false; kald++; }
  fs.writeFileSync(path.join(is, 'son.css'), kok.toString()); fs.writeFileSync(path.join(is, 'eslesmeyen.txt'), ayr.join('\n'));
  console.log(JSON.stringify({ farkliAnahtar: fark, gerekli: gerekli.size, kaldirilan: kald, toplam: L.length, eslesmeyen: ayr.length }));
}
