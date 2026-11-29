// Korant Online yetkili oyun sunucusu (V51). İstemci (oyun-son/js/api.js uzak kip) hiçbir sonucu kendisi hesaplamaz;
// her işlem buradan shared/world.js dispatch ile, çevrimdışı deneme kipindeki AYNI kurallarla uygulanır.
// Çalıştırma:  node sunucu/sunucu.mjs                       → bellek+dosya deposu (sunucu/veri/dunya.json), port 8080
//              DATABASE_URL=postgres://… node sunucu/sunucu.mjs → PostgreSQL (çoklu sunucu: aynı veritabanına birden çok örnek)
// Ortam: PORT, DATABASE_URL, DD_FILE, DD_YEREL=1 (index değiştirilmez: yerel kayıtlı derleme), DD_BUILD (derleme kimliği; boşsa oyun dosyalarının özeti), DD_BOTS=0|1 (yapay dünya),
//        DD_STATIC=0 (yalnız API), DD_SWEEP_MS (ortak oda süpürme aralığı).
// Yanıt kodları: oyun kuralı reddi 200 + {ok:false, code} (olağan akış; konsolu kirletmez) · kimlik 401 · oturum/sürüm kilidi 409 · protokol 400/404/405/413 · fren 429 · beklenmeyen 500.
// Gerçek ödeme KAPALI: /api/pay/* her zaman 'pay-off' döner. Geliştirici işlemleri (dev.*) sunucuda KAPALI (env.dev=false).
import http from 'node:http'; import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { dispatch, sweepCoop } from '../oyun-son/shared/world.js';
import { charOp, charCurrent, charList, CHAR_ACTIONS } from '../oyun-son/shared/account.js';
import { GameError } from '../oyun-son/shared/util.js';
import { publicState } from '../oyun-son/shared/guard.js';
import { nufusStatus, nufusView } from '../oyun-son/shared/nufus.js';
import * as AUTH from './auth.mjs';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'oyun-son');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.glb': 'model/gltf-binary' };
const BODY_MAX = 64 * 1024;
const SIKISTIR = new Set(['.js', '.mjs', '.css', '.html', '.json', '.svg', '.txt']);
const SK = new Map(); // anahtar: yol|kodlama → { m: mtimeMs, b: Buffer }
function sikistir(f, st, enc) {
  const k = f + '|' + enc, c = SK.get(k); if (c && c.m === st.mtimeMs) return c.b;
  const raw = fs.readFileSync(f);
  const b = enc === 'br' ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } }) : zlib.gzipSync(raw, { level: 9 });
  SK.set(k, { m: st.mtimeMs, b }); return b;
}

// Derleme kimliği: oyun kurallarını taşıyan dosyaların özeti (shared/ + js/). Değişince açık sekmeler 'stale' kilidi alır.
export function buildId(root = KOK) {
  const h = crypto.createHash('sha256');
  const gez = d => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) { const p = path.join(d, e.name); if (e.isDirectory()) gez(p); else if (/\.js$/.test(e.name)) h.update(e.name).update(fs.readFileSync(p)); } };
  gez(path.join(root, 'shared')); return h.digest('hex').slice(0, 12);
}

export async function makeStore(opts = {}) {
  const url = opts.databaseUrl ?? process.env.DATABASE_URL;
  if (url) { const { PgStore } = await import('./store-pg.mjs'); return new PgStore(url).init(); }
  const { FileStore } = await import('./store-file.mjs');
  return new FileStore(opts.file || process.env.DD_FILE || path.join(path.dirname(fileURLToPath(import.meta.url)), 'veri', 'dunya.json')).init();
}

export function createServer(store, opts = {}) {
  const BUILD = opts.build || process.env.DD_BUILD || buildId();
  const BOTS = (opts.bots ?? process.env.DD_BOTS ?? '1') !== '0' && opts.bots !== false;
  const STATIC = (opts.static ?? process.env.DD_STATIC ?? '1') !== '0' && opts.static !== false;
  const clock = opts.now || Date.now;
  const rand = () => crypto.randomInt(0, 2 ** 32) / 2 ** 32;
  const envOf = (req, extra = {}) => ({ now: clock(), rand, dev: false, bots: BOTS, guard: true, rules: BUILD, build: BUILD, cbuild: req.headers['x-dd-build'] || '', sid: String(req.headers['x-dd-session'] || '').slice(0, 40) || '', ...extra });
  let indexHtml = null, indexBr = null;
  // DD_YEREL=1: index.html olduğu gibi (çevrimdışı/yerel kayıtlı derleme) — yalnız sıkıştırmalı statik barındırma ve ölçüm için
  const YEREL = (opts.yerel ?? process.env.DD_YEREL ?? '0') === '1' || opts.yerel === true;
  const index = () => indexHtml ??= (s => (YEREL ? s : s.replace('window.DD_LOCAL = true;', 'window.DD_LOCAL = false;')))(fs.readFileSync(path.join(KOK, 'index.html'), 'utf8'));
  const send = (res, status, obj, hdr = {}) => { const b = JSON.stringify(obj); res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(b), ...SEC, ...hdr }); res.end(b); };
  const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY', 'Cross-Origin-Opener-Policy': 'same-origin' };
  const body = req => new Promise((ok, no) => { let n = 0; const parts = []; req.on('data', c => { n += c.length; if (n > BODY_MAX) { no(Object.assign(new GameError('too-large', 'İstek çok büyük.'), { status: 413 })); req.destroy(); } else parts.push(c); }); req.on('end', () => { if (!n) return ok({}); try { const j = JSON.parse(Buffer.concat(parts).toString('utf8')); ok(j && typeof j === 'object' && !Array.isArray(j) ? j : {}); } catch { no(Object.assign(new GameError('bad-json', 'Geçersiz istek.'), { status: 400 })); } }); req.on('error', no); });
  const bearer = req => { const a = req.headers.authorization || ''; return a.startsWith('Bearer ') ? a.slice(7) : ''; };
  const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  async function need(req) { const s = await AUTH.session(store, bearer(req), clock()); if (!s) throw Object.assign(new GameError('auth', 'Oturumun sona erdi. Yeniden giriş yap.'), { status: 401 }); return s; }
  // Seçili karakterle oturumu devral (açılış / karakter seçimi): ping, env.claim → p.sess bu sekmeye geçer, yasak bilgisi gelir
  async function claim(req, s) { const pid = await charCurrent(store, s.key); if (pid == null) return null; return dispatch(store, pid, { type: 'ping' }, envOf(req, { claim: true })); }
  const out = (r, extra = {}) => ({ ok: true, result: r?.result ?? null, state: r?.state ? publicState(r.state) : null, time: clock(), dev: false, build: BUILD, ...extra });

  const API = {
    '/api/auth/register': async (req, j) => { const r = await AUTH.register(store, j, clock()); return { ok: true, token: r.token, user: r.user, build: BUILD, time: clock() }; },
    '/api/auth/login': async (req, j) => { const r = await AUTH.login(store, j, clock(), ipOf(req)); return { ok: true, token: r.token, user: r.user, build: BUILD, time: clock() }; },
    '/api/auth/logout': async req => { await AUTH.logout(store, bearer(req)); return { ok: true }; },
    '/api/auth/password': async (req, j) => { const s = await need(req); const r = await AUTH.changePassword(store, s, j, clock()); return { ok: true, token: r.token }; },
    '/api/me': async req => { const s = await need(req); const r = await claim(req, s); const chars = await charList(store, s.key); return out(r, { chars, user: s.user }); },
    '/api/char': async (req, j) => {
      const s = await need(req); const type = String(j.type || '');
      if (!CHAR_ACTIONS.includes(type)) throw Object.assign(new GameError('bad-action', 'Geçersiz işlem.'), { status: 400 });
      const { type: _, ...a } = j; const result = await charOp(store, s.key, type, a, envOf(req));
      const r = type === 'char.create' || type === 'char.select' ? await claim(req, s) : null;
      return { ...out(r), result };
    },
    '/api/act': async (req, j) => {
      const s = await need(req); const type = String(j.type || '');
      if (!type || type.startsWith('char.') || type.startsWith('dev.')) throw Object.assign(new GameError('bad-action', 'Geçersiz işlem.'), { status: 400 });
      const pid = await charCurrent(store, s.key); if (pid == null) throw Object.assign(new GameError('no-char', 'Önce bir karakter seç.'), { status: 400 });
      return out(await dispatch(store, pid, j, envOf(req)));
    },
    '/api/nufus': async req => ({ ok: true, result: nufusView(await nufusStatus(store, envOf(req))) }),
  };
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.startsWith('/api/')) {
      try {
        if (req.method !== 'POST') throw Object.assign(new GameError('method', 'Yalnızca POST.'), { status: 405 });
        if (u.pathname.startsWith('/api/pay/')) return send(res, 403, { ok: false, code: 'pay-off', message: 'Bu sürümde satın alma yok; mağaza yakında açılıyor.' });
        const h = API[u.pathname]; if (!h) throw Object.assign(new GameError('not-found', 'Bilinmeyen uç.'), { status: 404 });
        return send(res, 200, await h(req, await body(req)));
      } catch (e) {
        if (e instanceof GameError) return send(res, e.status || (e.block ? 409 : 200), { ok: false, code: e.code, message: e.message, ...(e.info ? { info: e.info } : {}), ...(e.block ? { block: e.block, time: clock() } : {}) });
        console.error('[sunucu] beklenmeyen hata', u.pathname, e?.stack || e);
        return send(res, 500, { ok: false, code: 'server', message: 'Sunucu hatası.' });
      }
    }
    if (!STATIC || (req.method !== 'GET' && req.method !== 'HEAD')) return send(res, 404, { ok: false, code: 'not-found' });
    let rel; try { rel = decodeURIComponent(u.pathname); } catch { return send(res, 400, { ok: false }); }
    if (rel === '/' || rel === '/index.html') {
      const br = /\bbr\b/.test(req.headers['accept-encoding'] || ''); const b = br ? (indexBr ??= zlib.brotliCompressSync(Buffer.from(index()))) : Buffer.from(index());
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache', 'Vary': 'Accept-Encoding', 'Content-Length': b.length, ...(br ? { 'Content-Encoding': 'br' } : {}), ...SEC }); return res.end(req.method === 'HEAD' ? undefined : b); }
    const f = path.resolve(KOK, '.' + rel);
    if (!f.startsWith(KOK + path.sep) || /[\\/]_tasarim([\\/]|$)/.test(f) || /[\\/]\./.test(path.relative(KOK, f))) return send(res, 404, { ok: false, code: 'not-found' });
    fs.stat(f, (err, st) => {
      if (err || !st.isFile()) return send(res, 404, { ok: false, code: 'not-found' });
      const ext = path.extname(f).toLowerCase(), hdr = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': /sw\.js$/.test(f) ? 'no-cache' : 'public, max-age=300', 'Vary': 'Accept-Encoding', ...SEC };
      // F-013: metin türleri (JS, CSS, gömülü base64 paketleri) brotli/gzip ile; sıkıştırılmış hâl dosya+değişim zamanına göre bellekte saklanır
      const enc = SIKISTIR.has(ext) && st.size > 1024 ? (/\bbr\b/.test(req.headers['accept-encoding'] || '') ? 'br' : /\bgzip\b/.test(req.headers['accept-encoding'] || '') ? 'gzip' : null) : null;
      if (enc) { const buf = sikistir(f, st, enc); res.writeHead(200, { ...hdr, 'Content-Encoding': enc, 'Content-Length': buf.length }); return res.end(req.method === 'HEAD' ? undefined : buf); }
      // Range (ses/video akışı, iOS Safari şartı): yalnız istenen bayt aralığı gönderilir
      const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (rg && (rg[1] || rg[2])) {
        let a = rg[1] ? +rg[1] : Math.max(0, st.size - +rg[2]), b = rg[1] && rg[2] ? Math.min(+rg[2], st.size - 1) : st.size - 1;
        if (a > b || a >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}`, ...SEC }); return res.end(); }
        res.writeHead(206, { ...hdr, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
        if (req.method === 'HEAD') return res.end();
        return fs.createReadStream(f, { start: a, end: b }).pipe(res);
      }
      res.writeHead(200, { ...hdr, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(f).pipe(res);
    });
  });
  // Ortak oda (coop) süresi dolanları kapat: her sunucu örneği süpürür; iyimser sürüm denetimi çift işlemeyi önler
  const sweepMs = +(opts.sweepMs ?? process.env.DD_SWEEP_MS ?? 30000);
  const timer = sweepMs > 0 ? setInterval(() => { sweepCoop(store, { now: clock(), rand, bots: BOTS, dev: false }, 20).catch(e => console.error('[sunucu] süpürme', e?.message)); }, sweepMs) : null;
  timer?.unref?.();
  server.on('close', () => clearInterval(timer));
  server.build = BUILD;
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const store = await makeStore();
  const s = createServer(store); const port = +(process.env.PORT || 8080);
  s.listen(port, () => console.log(`[sunucu] Korant ${s.build} · ${process.env.DATABASE_URL ? 'PostgreSQL' : 'dosya deposu'} · http://localhost:${port}`));
  const kapat = async () => { s.close(); await store.close?.(); process.exit(0); };
  process.on('SIGINT', kapat); process.on('SIGTERM', kapat);
}
