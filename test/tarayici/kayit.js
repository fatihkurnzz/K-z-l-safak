// F-001 (kayıt kurtarma/göç) + F-021 (ikinci sekme uyarısı) gerçek tarayıcı testi.
// Kullanım: python3 -m http.server 8765 -d oyun-son &  ;  node test/tarayici/kayit.js <çıktı.json>
const { chromium } = require('playwright'); const fs = require('fs');
const out = process.argv[2] || 'kayit.json'; const PORT = process.env.PORT || 8765; const URL = `http://localhost:${PORT}/?gfx=low`;
const K = 'dd_local_world_v2';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 880, height: 406 } });
  const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
  const tk = async (pg, sel, ms = 8000) => { try { await pg.waitForSelector(sel, { timeout: ms }); await pg.evaluate(s => document.querySelector(s).click(), sel); return true; } catch { return false; } };
  const ac = async pg => { await pg.goto(URL); await pg.waitForTimeout(2000); await tk(pg, '.ld-go', 15000); await tk(pg, '.sv-go', 5000); await pg.waitForTimeout(2500); };
  const R = {}; const ok = (k, v) => { R[k] = !!v; };
  // 1) yeni karakter, kayıt oluşsun
  await ac(p); await p.waitForSelector('[data-o="race"]', { timeout: 20000 });
  await p.fill('#olzname', 'Kayitci'); await tk(p, '#olzgo'); await p.waitForTimeout(3000);
  for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector('.tskip, .p26o-x')?.click()); await p.waitForTimeout(800); }
  await p.evaluate(async () => { const C = await import('/js/ui-core.js'); try { await C.ACT.bag?.({}); } catch { } }); await p.waitForTimeout(1500);
  const sag = await p.evaluate(k => localStorage.getItem(k), K); ok('kayit_olustu', sag && JSON.parse(sag).v === 2);
  // 2) kayıt yarıya kesildi → kart, bozuk anahtar, asıl kayıt ezilmez
  const yarim = sag.slice(0, Math.floor(sag.length / 2));
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [K, yarim]); await ac(p);
  ok('kart_gorundu', await p.waitForSelector('#kayit-kurtar', { timeout: 10000 }).catch(() => null));
  await p.waitForTimeout(3000);
  const s2 = await p.evaluate(k => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); if (x.startsWith(k)) o[x] = localStorage.getItem(x).length; } return { asil: localStorage.getItem(k), anahtarlar: o }; }, K);
  ok('asil_ezilmedi', s2.asil === yarim);
  const bz = Object.keys(s2.anahtarlar).find(x => x.startsWith(K + '_bozuk_')); ok('bozuk_yedek_var', bz && s2.anahtarlar[bz] === yarim.length);
  ok('onceki_yedek_var', Object.hasOwn(s2.anahtarlar, K + '_yedek'));
  // dışa aktar düğmesi indirmeyi başlatır
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 5000 }).catch(() => null), p.evaluate(() => document.querySelector('#kayit-kurtar [data-k="aktar"]')?.click())]);
  ok('disa_aktar_indirdi', dl && /korant-kayit-.*\.json/.test(dl.suggestedFilename()));
  // 3) yedekten yükle → kart yok, karakter geri
  await Promise.all([p.waitForNavigation({ timeout: 10000 }).catch(() => null), p.evaluate(() => document.querySelector('#kayit-kurtar [data-k="yedek"]')?.click())]);
  await p.waitForTimeout(1500); await tk(p, '.ld-go', 15000); await tk(p, '.sv-go', 5000); await p.waitForTimeout(3000);
  ok('yedekten_kart_yok', !(await p.$('#kayit-kurtar')));
  ok('yedekten_karakter', await p.evaluate(() => /Kayitci/.test(document.body.innerText)));
  // 4) v:1 sağlam kayıt → göç, kart yok
  const v2 = await p.evaluate(k => localStorage.getItem(k), K);
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [K, JSON.stringify({ ...JSON.parse(v2), v: 1 })]); await ac(p); await p.waitForTimeout(1500);
  ok('v1_goc_kart_yok', !(await p.$('#kayit-kurtar'))); ok('v1_goc_karakter', await p.evaluate(() => /Kayitci/.test(document.body.innerText)));
  // 5) gelecek sürüm (v:99) → kart 'yeni'; iki adımlı onayla yeni başla
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [K, JSON.stringify({ ...JSON.parse(v2), v: 99 })]); await ac(p);
  ok('v99_kart', await p.waitForSelector('#kayit-kurtar', { timeout: 10000 }).catch(() => null));
  await p.evaluate(() => document.querySelector('#kayit-kurtar [data-k="yeni"]').click()); await p.waitForTimeout(300);
  ok('yeni_tek_tik_kapanmaz', await p.$('#kayit-kurtar'));
  await p.evaluate(() => document.querySelector('#kayit-kurtar [data-k="yeni"]').click()); await p.waitForTimeout(2500);
  ok('yeni_onayla_kapandi', !(await p.$('#kayit-kurtar')));
  ok('v99_veri_bozuk_anahtarda', await p.evaluate(k => { for (let i = 0; i < localStorage.length; i++) { const x = localStorage.key(i); try { if (x.startsWith(k + '_bozuk_') && JSON.parse(localStorage.getItem(x)).v === 99) return true; } catch { } } return false; }, K));
  // 6) F-021: ikinci sekme açılınca birinci sekmede 2 sn içinde uyarı
  await p.evaluate(([k, v]) => localStorage.setItem(k, v), [K, v2]); await ac(p); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const A = await import('/js/api.js'); const a = A.accountInfo(); if (a?.chars?.[0]) await A.act('char.select', { id: a.chars[0].id }); });
  R.sekme1_oyunda = await p.evaluate(async () => !!(await import('/js/api.js')).S);
  const p2 = await ctx.newPage(); await ac(p2); await p2.evaluate(() => document.querySelector('.kr-go, [data-a="charGo"], .cs-go')?.click());
  // karakter seçimi ikinci sekmede oturumu devralır
  await p2.evaluate(async () => { const A = await import('/js/api.js'); const a = A.accountInfo(); if (a?.chars?.[0]) await A.act('char.select', { id: a.chars[0].id }); });
  const t0 = Date.now(); let uyari = false;
  while (Date.now() - t0 < 2000 && !uyari) { uyari = await p.evaluate(async () => { const A = await import('/js/api.js'); return !!A.locked() && !!document.querySelector('#guvenlik, .gv-kilit, [data-lock], #kilit') || (!!A.locked() && /başka bir (cihazda|sekmede)/i.test(document.body.innerText)); }); if (!uyari) await p.waitForTimeout(150); }
  R.sekme_uyari_ms = uyari ? Date.now() - t0 : null; ok('sekme_uyari_2sn', uyari);
  R.kilitMetni = await p.evaluate(() => document.body.innerText.match(/[^\n]*başka bir[^\n]*/i)?.[0] || null);
  R.jsHata = err; const gecti = Object.entries(R).filter(([k, v]) => typeof v === 'boolean').every(([, v]) => v) && !err.length;
  R.durum = gecti ? 'GECTI' : 'KALDI';
  fs.writeFileSync(out, JSON.stringify(R, null, 1)); console.log(JSON.stringify(R)); await b.close(); process.exit(gecti ? 0 : 1);
})();
