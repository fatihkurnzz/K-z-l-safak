// V51 gerçek tarayıcı testi: ses dosyaları + özgün yaratık çizimleri (Playwright Chromium). Opus, 29.11.
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  node test/tarayici/v51_ses_yaratik.js <sancak|ocak> <çıktı.json> [ekran.png]
// Ölçer: başkent müziği gerçekten akıyor mu (öğe src, currentTime ilerliyor), ortam dosyası çözüldü mü, 48 SFX tek dosyası çözüldü mü,
// NPC karşılama/veda (Örs = demirci), dil EN iken replik çalmaz, 1-1 savaşında savaş müziği + yaratık sesleri + zafer, Ansiklopedi'de
// özgün yaratık resimleri (o-paketlerinden), ejder portresi, ?v51y=0 değil iken eşleme. Kanıt: JSON + ekran görüntüsü.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , race = 'sancak', out = 'v51.json', png = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 880, height: 406 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const err = []; const ag = [];
  p.on('pageerror', e => err.push('JS: ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error') err.push('C: ' + m.text().slice(0, 200)); });
  p.on('requestfinished', r => { const u = r.url(); if (/audio\/v51|b2d-o/.test(u)) ag.push(u.replace(/^.*\/(audio|js)\//, '$1/')); });
  p.on('requestfailed', r => { if (!/favicon/.test(r.url())) err.push('AĞ: ' + r.url().slice(-80) + ' ' + (r.failure()?.errorText || '')); });
  const tk = async (sel, ms = 8000) => { try { await p.waitForSelector(sel, { timeout: ms }); await p.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const w = ms => p.waitForTimeout(ms), ev = (f, a) => p.evaluate(f, a);
  const R = { race, adim: {} };
  await p.goto('http://localhost:' + (process.env.PORT || 8765) + '/'); await w(2500);
  R.adim.giris = await tk('.ld-go', 15000); await tk('.sv-go', 6000); await w(1000);
  R.adim.olustur = !!(await p.waitForSelector('[data-o="race"]', { timeout: 20000 }).catch(() => null));
  await ev(r => [...document.querySelectorAll('[data-o="race"]')][r === 'ocak' ? 1 : 0].click(), race);
  await p.fill('#olzname', 'Ses' + (race === 'ocak' ? 'O' : 'S')); await tk('#olzgo'); await w(2500);
  await tk('#tkenter', 12000); await w(2000);
  await ev(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click()); await w(1500);
  await ev(() => document.querySelector('.tskip')?.click()); await w(1000);
  for (let i = 0; i < 4; i++) { await ev(() => { for (const b of document.querySelectorAll('button')) { if (/^(Atla|Evet|Tamam|Onayla|Evet, atla|Öğreticiyi atla)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } } document.querySelector('.p26o-x')?.click(); }); await w(1500); }
  await ev(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"]')?.click(); });
  await p.mouse.click(440, 30); await w(6000); // dokunuş: ses bağlamı açılır; müzik akışı ve dosyalar iner
  const durum = () => ev(async () => { const A = await import('/js/audio.js'); const s = A.audioState(); return { ctx: s.state, scene: window.DD_AUDIO.scene(), loops: s.loops, media: s.media.filter(m => m.busy === 'play').map(m => ({ src: m.src.replace(/^.*\/audio\//, ''), t: +m.t.toFixed(2), paused: m.paused, ready: m.ready })), files: A.fileStats(), recent: s.recent }; });
  const d1 = await durum(); await w(2500); const d1b = await durum();
  R.hub = { ...d1, ilerledi: d1b.media.some(m => d1.media.some(n => n.src === m.src && m.t > n.t + 1)) };
  // NPC: Örs (demirci) — karşılama, sonra pencereyi kapat → veda
  await ev(async () => { const C = await import('/js/ui-core.js'); C.ACT.building({ id: 'anvil' }); }); await w(3000);
  R.npc = { acilis: await ev(() => window.DD_NPCSES?.npcDurum()) };
  await ev(async () => { const C = await import('/js/ui-core.js'); C.closeWin(); }); await w(1500);
  R.npc.kapanis = await ev(() => window.DD_NPCSES?.npcDurum());
  R.npc.dosya = (await durum()).files.hazir.filter(x => /npc/.test(x));
  // Dil EN: replik çalmamalı
  R.npcEn = await ev(async () => { const I = await import('/js/i18n.js'); const eski = I.lang(); try { localStorage.setItem('dd_lang', 'en'); } catch { } const M = await import('/js/i18n.js'); const setL = M.setLang || M.setLanguage; if (setL) setL('en'); const once = JSON.stringify(window.DD_NPCSES.npcDurum().son); const C = await import('/js/ui-core.js'); C.ACT.building({ id: 'han' }); await new Promise(r => setTimeout(r, 600)); const r2 = { dil: M.lang(), acik: window.DD_NPCSES.npcDurum().acik, degisti: JSON.stringify(window.DD_NPCSES.npcDurum().son) !== once }; C.closeWin(true); if (setL) setL(eski); return r2; });
  await w(800);
  // Ansiklopedi / arayüz: özgün yaratık resimleri
  R.yaratik = await ev(async () => {
    const Y = await import('/js/yaratik2d.js'); const sonuc = {};
    for (const id of ['black_guard', 'lycan', 'man_eating_tarantula', 'troll_shaman', 'gold_dragon', 'dark_soldier']) {
      const e = Y.YARATIK[id]; let u = Y.mobResim(id, true); for (let i = 0; i < 40 && !u; i++) { await new Promise(r => setTimeout(r, 100)); u = Y.mobResim(id, true); }
      const P = Y.HAZIR[e[0]]; sonuc[id] = { paket: e[0], anahtar: e[1], tint: e[2], resim: !!u && u === 'data:image/webp;base64,' + P?.[e[1]]?.bekleme, portre: !!P?.[e[1]]?.portre };
    }
    const B = await import('/js/savas-birim2d.js'); sonuc.cozum = B.cozum({ mob: 'gold_dragon', boss: true }); sonuc.cozumEski = B.cozum({ mob: 'wraith' });
    await Y.paket('p26'); sonuc.p26 = Object.keys(Y.HAZIR.p26?.['kul-lordu'] || {});
    return sonuc;
  });
  if (png) { await ev(async () => { const C = await import('/js/ui-core.js'); await C.ACT.codex?.({}); }); await w(2500); await p.screenshot({ path: png.replace(/\.png$/, '_ansiklopedi.png') }); await ev(async () => { const C = await import('/js/ui-core.js'); C.closeWin(true); }); }
  // Gerçek savaş 1-1 (OTO): savaş müziği ve yaratık sesleri
  await ev(() => localStorage.setItem('dd_oto', '1'));
  await ev(async () => { const C = await import('/js/ui-core.js'); await C.ACT.stage({ id: '1-1' }); }); await w(1500);
  await ev(async () => { const C = await import('/js/ui-core.js'); C.ACT.vsStart(); }); await w(5000);
  const ds = await durum(); if (png) await p.screenshot({ path: png });
  let son = false; for (let i = 0; i < 50 && !son; i++) { await w(1000); son = await ev(() => !!document.querySelector('.p25bres')); }
  await w(1500); const dz = await durum();
  R.savas = { scene: ds.scene, media: ds.media, mod: await ev(() => window.DD_SAVAS), sonuc: son, zafer: await ev(() => !!document.querySelector('.p25bres.zafer')), sesler: [...new Set([...ds.recent, ...dz.recent].filter(Boolean))], files: dz.files.hazir };
  R.ag = [...new Set(ag)]; R.err = [...new Set(err)];
  fs.writeFileSync(out, JSON.stringify(R, null, 1));
  const ok = R.hub.scene.includes(race === 'ocak' ? 'mus.v51.m02' : 'mus.v51.m01') && R.hub.ilerledi && R.hub.files.hazir.some(x => x.startsWith('audio/v51/sfx')) && R.npc.acilis?.ziyaret?.selam && R.npc.kapanis?.son && Object.keys(R.npc.kapanis.son).some(k => k.endsWith(':veda'))
    && !R.npcEn.degisti && Object.values(R.yaratik).filter(x => x && 'resim' in x).every(x => x.resim) && R.savas.scene.includes('mus.v51.m05_pve_farm') && R.savas.sonuc && R.err.length === 0;
  console.log(JSON.stringify({ ok, hub: { scene: R.hub.scene, media: R.hub.media, ilerledi: R.hub.ilerledi, hazir: R.hub.files.hazir, uz: R.hub.files.uz }, npc: R.npc, npcEn: R.npcEn, yaratik: R.yaratik, savas: { ...R.savas, files: undefined }, err: R.err }, null, 0));
  await b.close(); process.exit(ok ? 0 : 1);
})();
