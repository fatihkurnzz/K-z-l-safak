// K-03 Şatom + K-02 XP terimi + F-013 müzik biçimi tarayıcı denetimi. Kullanım: node test/tarayici/satom.js <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs');
const out = process.argv[2] || 'satom.json', PORT = process.env.PORT || 8765;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 } }); const p = await ctx.newPage();
  const err = [], muz = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
  p.on('request', r => { if (/\/audio\//.test(r.url())) muz.push(r.url().replace(/^.*\/audio\//, '')); });
  const tk = async (s, ms = 8000) => { try { await p.waitForSelector(s, { timeout: ms }); await p.evaluate(x => document.querySelector(x).click(), s); return true; } catch { return false; } };
  await p.goto(`http://localhost:${PORT}/?gfx=low`); await p.waitForTimeout(2000); await tk('.ld-go', 15000); await tk('.sv-go', 5000);
  await p.waitForSelector('[data-o="race"]', { timeout: 20000 }); await p.fill('#olzname', 'Satomcu'); await tk('#olzgo'); await p.waitForTimeout(2500);
  await tk('#tkenter', 10000); await p.waitForTimeout(2000); await p.evaluate(() => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Geç')?.click());
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(1200); await p.evaluate(() => { document.querySelector('.tskip, .p26o-x')?.click(); for (const b of document.querySelectorAll('button')) if (/^(Evet, atla|Atla|Tamam)$/.test(b.textContent.trim()) && b.offsetParent) { b.click(); break; } }); }
  await p.evaluate(() => { const m = document.querySelector('#modal'); if (m && !m.hidden) m.querySelector('[data-a="closeModal"], .mx')?.click(); }); await p.waitForTimeout(1500);
  const R = {};
  R.hudXp = await p.evaluate(() => (document.querySelector('.s2-exp b, .expbar b')?.textContent || '').trim());
  // Şatom etiketi 2B'de Klan Obası'nda (Çarşı ve yeni başkentte eski Kapı zaten yok): geliştirici araçlarıyla klan kur, obaya git
  R.klan = await p.evaluate(async () => { const C = await import('/js/ui-core.js'), A = await import('/js/api.js');
    try { for (let i = 0; i < 4; i++) await C.ACT.devLevel(); await C.ACT.devGive(); await A.act('clan.create', { name: 'Satomlar' }); } catch (e) { return 'hata: ' + e.message; } return !!A.S.clan; });
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); document.querySelector('#modal').hidden = true; C.ACT.goKlan(); }); await p.waitForTimeout(3500);
  R.yer = await p.evaluate(() => document.documentElement.dataset.hub2d || document.documentElement.dataset.place);
  R.etiket = await p.evaluate(() => document.querySelector('.blabel[data-id="gate"]')?.textContent.trim() || null);
  await p.evaluate(() => document.querySelector('#modal') && (document.querySelector('#modal').hidden = true));
  await p.evaluate(() => document.querySelector('.blabel[data-id="gate"]')?.click()); await p.waitForTimeout(1200);
  R.satomPencereAcmadi = await p.evaluate(() => document.querySelector('#modal').hidden && document.querySelector('#win').hidden);
  R.savasDugmesi = await p.evaluate(() => !!document.querySelector('.s2-savas'));
  // SAVAŞ → Sefer yolu çalışıyor (PvE erişimi korunuyor)
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); C.ACT.savas(); }); await p.waitForTimeout(800);
  R.seferVar = await p.evaluate(() => !!document.querySelector('#modal [data-a="svGo"]'));
  await p.evaluate(() => document.querySelector('#modal [data-a="svGo"]')?.click()); await p.waitForTimeout(1500);
  R.seferAcildi = await p.evaluate(() => !document.querySelector('#win').hidden);
  R.muzik = [...new Set(muz)]; R.muzikOgg = R.muzik.length > 0 && R.muzik.every(x => /\.ogg/.test(x));
  R.xpDogru = /^XP %/.test(R.hudXp);
  R.jsHata = err; R.durum = R.etiket === 'Şatom' && R.satomPencereAcmadi && R.seferVar && R.seferAcildi && R.xpDogru && R.muzikOgg && !err.length ? 'GECTI' : 'KALDI';
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); process.exit(R.durum === 'GECTI' ? 0 : 1);
})();
