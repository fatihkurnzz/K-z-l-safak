// F-005/006/007 ölçü denetimi: her ekranda/sekmede görünür yazı < 11 px ve dokunma hedefi < 44×44 px (880+), sekme etiketi kırılması.
// Kullanım: node test/tarayici/dil.js <sancak|ocak> <çıktı.json> [W] [H] [ekranlar|hepsi]  (duman.js tabanlı)
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  node test/tarayici/duman.js <sancak|ocak> <çıktı.json> [W=880] [H=406] [ekranlar virgüllü|hepsi|yok] [gfx=low|med|high, boş=varsayılan]
// Ölçer: başkente kadar ağ aktarımı (bayt, istek), JS yığını, JS hataları, her ekranın açılması, bir gerçek savaş (1-1).
// Taze tarayıcı bağlamı = boş önbellek + boş localStorage (soğuk açılış).
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race = 'sancak', out = 'duman.json', W = '880', H = '406', only = 'hepsi', gfx = ''] = process.argv;
const HEPSI = ['bag', 'karakter', 'party', 'quests', 'shop', 'clan', 'mail', 'market', 'pazar', 'settings', 'rank', 'friends', 'notifs', 'calendar', 'codex', 'rehber', 'achs', 'titles', 'premium', 'profile', 'server', 'wheel', 'anvil', 'mine', 'iksir', 'monument', 'karaborsa', 'tuccar', 'yashka', 'meydan', 'nobet', 'baskin', 'destan', 'diyarMap', 'gate', 'hall', 'balik', 'savas', 'season', 'reports', 'news', 'onlineOpen', 'starterOpen', 'yakutMenu', 'premiumMenu', 'supportMenu', 'rankMenu', 'titlesMenu', 'friendsMenu', 'gateMenu', 'otag', 'clanhq', 'erisim', 'questLog', 'promoMenu', 'chatOpen', 'drawer', 'otagMenu', 'mnMain', 'czArena', 'czHall', 'czMarket', 'gateZones', 'gatePvp', 'gateEvents', 'gateDestan', 'gateKlan', 'hotbar', 'modInfo', 'worldInfo', 'chatMenu', 'quick'];
const EKRAN = only === 'yok' ? [] : only === 'hepsi' ? HEPSI : only.split(',');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1, ...(process.env.SW_ENGEL ? { serviceWorkers: 'block' } : {}) });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Performance.enable');
  const net = { bayt: 0, istek: 0, tur: {} }, url = {}, boy = {}; let olcuyor = true;
  cdp.on('Network.loadingFinished', e => { if (olcuyor) { net.bayt += e.encodedDataLength; net.istek++; boy[e.requestId] = e.encodedDataLength; } });
  const kim = {}; cdp.on('Network.requestWillBeSent', e => { url[e.requestId] = e.request.url.replace(/^https?:\/\/[^/]+/, ''); const st = e.initiator?.stack; const fr = []; for (let s = st; s && fr.length < 6; s = s.parent) for (const c of s.callFrames || []) if (fr.length < 6) fr.push((c.url || '').replace(/^.*\//, '') + ':' + c.lineNumber + ' ' + c.functionName); kim[e.requestId] = fr.join(' < '); });
  cdp.on('Network.responseReceived', e => { if (olcuyor) { const t = e.type || 'Other'; net.tur[t] = (net.tur[t] || 0) + 1; } });
  const err = []; p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('response', async r => { if (r.status() >= 400 && /\/api\//.test(r.url())) { let b = ''; try { b = (await r.text()).slice(0, 160); } catch { } err.push('API ' + r.status() + ' ' + r.url().replace(/^.*\/api/, '/api') + ' ' + (r.request().postData() || '').slice(0, 80) + ' → ' + b); } });
  p.on('requestfailed', r => { if (!/favicon/.test(r.url())) err.push('AĞ: ' + r.url().slice(-80) + ' ' + (r.failure()?.errorText || '')); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const t0 = Date.now(); const adim = {};
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/' + (gfx ? '?gfx=' + gfx : '')); await p.waitForTimeout(2500);
  adim.giris = await tk('.ld-go', 15000); await tk('.sv-go', 6000); await p.waitForTimeout(1000);
  // Sunucuya bağlı derleme (DD_LOCAL=false): giriş ekranında hesap aç (SUNUCU_KULLANICI ortam değişkeni ya da rastgele)
  if (await p.waitForSelector('#giris form', { timeout: 4000 }).catch(() => null)) {
    const u = process.env.SUNUCU_KULLANICI || ('t' + Date.now().toString(36)).slice(0, 20);
    await p.evaluate(() => document.querySelector('#giris [data-m="register"]').click()); await p.waitForTimeout(300);
    await p.fill('#giris [name=user]', u); await p.fill('#giris [name=pass]', 'gizli1234'); await p.fill('#giris [name=pass2]', 'gizli1234');
    await p.evaluate(() => document.querySelector('#giris .gr-go').click()); await p.waitForTimeout(2000);
    adim.sunucuGiris = !(await p.$('#giris')); await tk('.ld-go', 4000); await tk('.sv-go', 4000);
  }
  adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 20000 }).catch(() => null));
  await p.evaluate(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Duman' + (race === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 12000); await p.waitForTimeout(2000);
  await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.tskip')?.click()); await p.waitForTimeout(1000);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.waitForTimeout(+(process.env.BEKLE_MS || 4000)); // başkent sahnesi ve tembel paketler otursun (F-013 uzun ölçüm: BEKLE_MS=30000)
  adim.hub = await p.evaluate(() => document.documentElement.dataset.hub2d || (document.querySelector('#hud') ? 'hud' : null));
  olcuyor = false;
  const pm = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const hubOlcu = { bayt: net.bayt, MB: +(net.bayt / 1048576).toFixed(2), istek: net.istek, tur: net.tur, jsYigin_MB: +(pm.JSHeapUsedSize / 1048576).toFixed(1), enBuyuk: Object.entries(boy).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => [url[k], +(v / 1048576).toFixed(2), kim[k] || '']), sure_sn: +((Date.now() - t0) / 1000).toFixed(1) };
  const hubHata = err.length;
  const kapat = () => p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) { m.hidden = true; m.innerHTML = ''; } return import('/js/ui-core.js').then(C => C.closeWin(true)).catch(() => {}); });
  const ekran = [];
  for (const e of EKRAN) {
    const once = err.length;
    const r = await p.evaluate(async e => { const C = await import('/js/ui-core.js'); if (!C.ACT[e]) return 'tanımsız'; try { await C.ACT[e]({}); return 'ok'; } catch (x) { return 'istisna: ' + String(x.message).slice(0, 100); } }, e);
    await p.waitForTimeout(700);
    const gor = await p.evaluate(() => { const w = document.querySelector('#win:not([hidden])'), m = document.querySelector('#modal:not([hidden])'); return w ? 'pencere' : m ? 'modal' : 'yok'; });
    const trTopla = () => p.evaluate(() => { const out = new Set(); const kok = document.querySelector('#win:not([hidden]) .frame, #modal:not([hidden]) .box'); if (!kok) return [];
      const vis = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
      const ad = e => (e.id ? '#' + e.id : e.tagName.toLowerCase()) + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const t = n.textContent.trim(), el = n.parentElement; if (!t || !el || !vis(el)) continue; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 10.95) out.add('YAZI ' + fs.toFixed(1) + 'px ' + ad(el) + ' «' + t.slice(0, 24) + '»'); }
      for (const el of kok.querySelectorAll('button, [data-a], a[href], input, select')) { if (!vis(el) || el.disabled) continue; const r = el.getBoundingClientRect(); if (r.width >= 44 && r.height >= 44) continue;
        // gerçek isabet: saydam ::after genişletmeleri dahil; merkezden ±21 px'te dokunuş bu öğeye (ya da içine) düşüyor mu
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2, vur = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
        const yatay = r.width >= 44 || (vur(cx - 21, cy) && vur(cx + 21, cy)), dikey = r.height >= 44 || (vur(cx, cy - 21) && vur(cx, cy + 21));
        if (!vur(cx, cy)) continue; // üstü başka katmanla örtülü (görünmez): sayılmaz
        if (!yatay || !dikey) out.add('HEDEF ' + Math.round(r.width) + '×' + Math.round(r.height) + ' ' + ad(el) + (el.dataset.a ? '[' + el.dataset.a + ']' : '')); }
      for (const el of kok.querySelectorAll('nav.tabs button, .sub button')) { if (!vis(el)) continue; const b = el.querySelector('b') || el; const lh = parseFloat(getComputedStyle(b).lineHeight) || parseFloat(getComputedStyle(b).fontSize) * 1.3; if (b.getBoundingClientRect().height > lh * 1.6) out.add('KIRILMA ' + ad(el) + ' «' + b.textContent.trim().slice(0, 20) + '»'); }
      return [...out]; });
    const tr = await trTopla(); const sek = await p.evaluate(() => [...document.querySelectorAll('#win:not([hidden]) nav.tabs button')].map(x => x.dataset.id).filter(Boolean));
    for (const t of sek.slice(1)) { await p.evaluate(async t => { const C = await import('/js/ui-core.js'); try { C.ACT.tab({ id: t }); } catch { } }, t); await p.waitForTimeout(500); for (const x of await trTopla()) if (!tr.includes(x)) tr.push(x); }
    ekran.push({ e, r, gor, tr, yeniHata: err.slice(once) }); await kapat(); await p.waitForTimeout(300);
  }
  // gerçek savaş: 1-1 aşaması, OTO
  let savas = null, savasVs = null;
  if (!process.env.DIL_SAVAS) savas = { r: 'atlandı' }; else try {
    await p.evaluate(() => localStorage.setItem('dd_oto', '1'));
    const once = err.length;
    const r = await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { await C.ACT.stage({ id: '1-1' }); return 'ok'; } catch (x) { return 'istisna: ' + x.message; } });
    await p.waitForTimeout(1500);
    const vs = await p.evaluate(() => !!document.querySelector('#win .vs2'));
    await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); });
    let son = false; for (let i = 0; i < 50 && !son; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => !!document.querySelector('.p25bres')); }
    savasVs = vs;
    savas = { r, vs: savasVs, sonuc: son, zafer: await p.evaluate(() => !!document.querySelector('.p25bres.zafer')), yeniHata: err.slice(once) };
  } catch (x) { savas = { r: 'test istisnası ' + x.message }; }
  const trHepsi = [...new Set(ekran.flatMap(x => x.tr || []))];
  const sonuc = { trSayi: trHepsi.length, trHepsi, race, W: +W, H: +H, adim, hub: hubOlcu, hubHata, err: [...new Set(err)].slice(0, 60), ekranSayisi: ekran.length, acilan: ekran.filter(x => x.gor !== 'yok').length, istisna: ekran.filter(x => x.r !== 'ok'), hataliEkran: ekran.filter(x => x.yeniHata.length), savas, ekran };
  fs.writeFileSync(out, JSON.stringify(sonuc, null, 1));
  console.log(JSON.stringify({ trSayi: trHepsi.length, race, adim, hub: hubOlcu, hubHata, ekran: `${sonuc.acilan}/${sonuc.ekranSayisi}`, istisna: sonuc.istisna.length, hataliEkran: sonuc.hataliEkran.map(x => x.e), savas: savas && { r: savas.r, vs: savas.vs, sonuc: savas.sonuc, zafer: savas.zafer, hata: savas.yeniHata?.length }, toplamHata: err.length }));
  await b.close();
})();
