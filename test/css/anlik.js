// K-08 !important temizliği için hesaplanmış stil anlık görüntüsü.
// Kullanım: node test/css/anlik.js <sancak|ocak> <W> <H> <çıktı.json> [değiştirilecek_css_yolu=yerel_dosya ...]
//   Değiştirme: "css/duzen.css=/tmp/duzen.css" → tarayıcı o CSS'i diskteki yerine verilen dosyadan alır (oyun dosyası değişmez).
// Çıktı: { ekran: { yol: "prop=değer|…" } , eslesme: {sec: [yollar]} } — her ekranda #win/#modal/#hud/#battleUI içindeki görünür öğeler
// ve ::before/::after. ESLESME_DOSYASI ortam değişkeni verilirse (seçici listesi JSON) her seçicinin eşleştiği yollar da yazılır.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race = 'sancak', W = '880', H = '406', out = 'anlik.json', ...degis] = process.argv;
const EKRAN = ['bag', 'karakter', 'quests', 'shop', 'clan', 'mail', 'market', 'settings', 'rank', 'friends', 'notifs', 'calendar', 'codex', 'achs', 'profile', 'wheel', 'anvil', 'mine', 'iksir', 'monument', 'karaborsa', 'tuccar', 'meydan', 'nobet', 'baskin', 'destan', 'diyarMap', 'gate', 'season', 'news', 'yakutMenu', 'premiumMenu', 'otag', 'erisim', 'drawer', 'chatOpen', 'gateZones', 'hotbar', 'quick'];
const PROPS = ['display', 'position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'font-size', 'font-weight', 'font-family', 'line-height', 'color', 'background-color', 'background-image', 'background-size', 'background-position', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width', 'border-top-color', 'border-image-source', 'border-image-slice', 'border-image-width', 'border-radius', 'box-shadow', 'opacity', 'visibility', 'z-index', 'transform', 'filter', 'flex-grow', 'flex-shrink', 'flex-basis', 'flex-direction', 'flex-wrap', 'align-items', 'justify-content', 'grid-template-columns', 'column-gap', 'row-gap', 'text-align', 'white-space', 'overflow-x', 'overflow-y', 'text-shadow', 'letter-spacing', 'text-transform', 'clip-path', 'content', 'inset', 'object-fit', 'pointer-events', 'mask-image', '-webkit-mask-image', 'aspect-ratio', 'order', 'text-overflow', 'font-style', 'gap'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, serviceWorkers: 'block' }); const p = await ctx.newPage();
  for (const d of degis) { const [yol, dosya] = d.split('='); const govde = fs.readFileSync(dosya, 'utf8'); await p.route('**/' + yol, r => r.fulfill({ status: 200, contentType: 'text/css; charset=utf-8', body: govde })); }
  await p.addInitScript(() => { try { localStorage.setItem('dd_canli', '0'); localStorage.setItem('dd_efekt', 'az'); } catch { } Math.random = (() => { let s = 1234567; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    let t = 7654321; crypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) { t = (t * 48271) % 2147483647; a[i] = t % (a.BYTES_PER_ELEMENT === 1 ? 256 : a.BYTES_PER_ELEMENT === 2 ? 65536 : 4294967296); } return a; }; });
  const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 120)));
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(x => document.querySelector(x).click(), s); } catch { } };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/?gfx=low'); await p.waitForTimeout(1500); await tk('.ld-go', 15000); await tk('.sv-go', 5000);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 }); await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Anlik'); await tk('#olzgo'); await p.waitForTimeout(2000); await tk('#tkenter', 10000); await p.waitForTimeout(1500);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click());
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(900); await p.evaluate(() => { document.querySelector('.tskip, .p26o-x')?.click(); for (const b of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } }); }
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); for (let i = 0; i < 4; i++) await C.ACT.devLevel(); await C.ACT.devGive(); await C.ACT.devGear(); const m = document.querySelector('#modal'); m.hidden = true; });
  await p.waitForTimeout(1500);
  const secler = process.env.ESLESME_DOSYASI ? JSON.parse(fs.readFileSync(process.env.ESLESME_DOSYASI, 'utf8')) : [];
  const al = () => p.evaluate(([PROPS, secler]) => {
    const kok = [...document.querySelectorAll('#win:not([hidden]) .frame, #modal:not([hidden]) .box, #battleUI:not([hidden])')]; if (!kok.length) kok.push(document.querySelector('#hud') || document.body);
    const yol = e => { const a = []; for (let x = e; x && x !== document.body; x = x.parentElement) { let i = 0; for (let s = x; (s = s.previousElementSibling);) if (s.tagName === x.tagName) i++; a.push(x.tagName.toLowerCase() + (x.id ? '#' + x.id : '') + ':' + i); } return a.reverse().join('>'); };
    const o = {}, ess = {}; const yaz = (k, cs, e) => { o[k] = PROPS.map(q => q + '=' + cs.getPropertyValue(q)).join('|') + '|metin=' + (e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : ''); };
    const els = []; for (const K of kok) { els.push(K); for (const e of K.querySelectorAll('*')) if (e.getClientRects().length) els.push(e); }
    for (const e of els) { const y = yol(e); yaz(y, getComputedStyle(e), e); for (const ps of ['::before', '::after']) { const c = getComputedStyle(e, ps); if (c.content && c.content !== 'none' && c.content !== 'normal') yaz(y + ps, c, e); } }
    secler.forEach((s, i) => { try { const L = els.filter(e => e.matches(s)).map(yol); if (L.length) ess[i] = L; } catch { } });
    return { o, ess };
  }, [PROPS, secler]);
  const sonuc = { ekran: {}, eslesme: {} };
  const kaydet = (ad, r) => { sonuc.ekran[ad] = r.o; for (const [i, L] of Object.entries(r.ess)) (sonuc.eslesme[i] ||= []).push(...L.map(y => ad + '§' + y)); };
  kaydet('hub', await al());
  const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
  for (const e of EKRAN) { await p.evaluate(async e => { const C = await import('/js/ui-core.js'); try { await C.ACT[e]({}); } catch { } }, e); await p.waitForTimeout(650); kaydet(e, await al()); await kapat(); await p.waitForTimeout(200); }
  // savaş HUD'u (1-1, OTO kapalı: ilk tur)
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); }); await p.waitForTimeout(900);
  kaydet('vs', await al());
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); }); await p.waitForTimeout(2500); kaydet('savas', await al());
  sonuc.err = err; fs.writeFileSync(out, JSON.stringify(sonuc)); console.log('tamam', Object.keys(sonuc.ekran).length, 'ekran', err.length, 'hata'); await b.close();
})();
