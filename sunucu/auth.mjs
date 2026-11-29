// Hesap girişi: kullanıcı adı + şifre → oturum jetonu. Şifre scrypt (tuzlu) ile, jeton yalnız SHA-256 özetiyle saklanır.
// Belgeler depoda (her depo türünde aynı): 'auth_user' (anahtar: kullanıcı adı) ve 'auth_sess' (anahtar: jeton özeti).
// Hesap anahtarı (shared/account.js) = 'u:' + kullanıcı adı. Kurallar istemcideki ui-giris.js ipucuyla aynıdır.
import crypto from 'node:crypto';
import { GameError } from '../oyun-son/shared/util.js';

export const AUTH = { userRe: /^[a-z0-9_.]{3,20}$/, passMin: 8, passMax: 72, sessDays: 30, maxFail: 8, failWindowMs: 15 * 60000 };
const fail = (code, message, status = 400) => { const e = new GameError(code, message); e.status = status; throw e; };
const scrypt = (pass, salt) => new Promise((ok, no) => crypto.scrypt(pass, salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? no(e) : ok(k))));
export const tokenHash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
export const acctKey = user => 'u:' + user;
const normUser = u => (typeof u === 'string' ? u.trim().toLowerCase() : '');
export function checkPass(p) {
  if (typeof p !== 'string' || p.length < AUTH.passMin || p.length > AUTH.passMax) fail('bad-pass', `Şifre ${AUTH.passMin}–${AUTH.passMax} karakter olmalı.`);
  if (!/\p{L}/u.test(p) || !/\d/.test(p)) fail('bad-pass', 'Şifre en az bir harf ve bir rakam içermeli.');
}
// Kaba kuvvet freni: kullanıcı adı + adres başına pencere içinde en çok maxFail hatalı deneme (sunucu örneği başına bellekte)
const fails = new Map();
const failKey = (user, ip) => user + '|' + ip;
function throttle(user, ip, now) { const f = fails.get(failKey(user, ip)); if (f && f.n >= AUTH.maxFail && now - f.at < AUTH.failWindowMs) fail('rate', 'Çok fazla hatalı deneme. Biraz sonra tekrar dene.', 429); }
function failed(user, ip, now) { const k = failKey(user, ip), f = fails.get(k); fails.set(k, !f || now - f.at > AUTH.failWindowMs ? { n: 1, at: now } : { n: f.n + 1, at: f.at }); if (fails.size > 50000) fails.clear(); }

async function newSession(store, user, now) {
  const token = crypto.randomBytes(32).toString('base64url');
  const ok = await store.commit([{ t: 'put', coll: 'auth_sess', id: tokenHash(token), doc: { u: user, at: now, exp: now + AUTH.sessDays * 86400000 }, ver: null, k1: user, n1: now }]);
  if (!ok) fail('conflict', 'Eşzamanlı işlem. Tekrar dene.', 409);
  return token;
}
export async function register(store, { user, pass }, now) {
  const u = normUser(user);
  if (!AUTH.userRe.test(u)) fail('bad-user', 'Kullanıcı adı 3–20 karakter (küçük harf, rakam, _ ya da .) olmalı.');
  checkPass(pass);
  const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pass, salt)).toString('hex');
  if (!(await store.commit([{ t: 'put', coll: 'auth_user', id: u, doc: { salt, hash, at: now }, ver: null, k1: 'u', n1: now }]))) fail('user-taken', 'Bu kullanıcı adı alınmış.', 409);
  return { user: u, token: await newSession(store, u, now) };
}
export async function login(store, { user, pass }, now, ip = '') {
  const u = normUser(user); throttle(u, ip, now);
  const r = AUTH.userRe.test(u) ? await store.get('auth_user', u) : null;
  // kullanıcı yoksa da aynı maliyetle hesapla (zamanlama farkıyla ad yoklanamasın)
  const salt = r?.doc.salt || 'yok', want = Buffer.from(r?.doc.hash || '0'.repeat(64), 'hex'), got = await scrypt(typeof pass === 'string' ? pass.slice(0, AUTH.passMax) : '', salt);
  if (!r || !crypto.timingSafeEqual(want, got)) { failed(u, ip, now); fail('bad-login', 'Kullanıcı adı ya da şifre yanlış.', 401); }
  fails.delete(failKey(u, ip));
  return { user: u, token: await newSession(store, u, now) };
}
export async function session(store, token, now) {
  if (typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  const r = await store.get('auth_sess', tokenHash(token));
  if (!r || r.doc.exp < now) return null;
  return { user: r.doc.u, key: acctKey(r.doc.u), th: tokenHash(token), ver: r.ver };
}
export async function logout(store, token) { const th = tokenHash(token || ''); const r = await store.get('auth_sess', th); if (r) await store.commit([{ t: 'del', coll: 'auth_sess', id: th }]); return true; }
export async function changePassword(store, sess, { old, pass }, now) {
  const r = await store.get('auth_user', sess.user); if (!r) fail('auth', 'Oturum bulunamadı.', 401);
  if (!crypto.timingSafeEqual(Buffer.from(r.doc.hash, 'hex'), await scrypt(String(old || ''), r.doc.salt))) fail('bad-login', 'Eski şifre yanlış.', 401);
  checkPass(pass);
  const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pass, salt)).toString('hex');
  // Şifre değişince hesabın BÜTÜN oturumları düşer (çalınmış jeton geçersiz olur); bu cihaza yeni jeton verilir
  const old2 = await store.query('auth_sess', { k1: sess.user, limit: 200 });
  if (!(await store.commit([{ t: 'put', coll: 'auth_user', id: sess.user, doc: { ...r.doc, salt, hash }, ver: r.ver, k1: 'u', n1: r.doc.at }, ...old2.map(x => ({ t: 'del', coll: 'auth_sess', id: x.id }))]))) fail('conflict', 'Eşzamanlı işlem. Tekrar dene.', 409);
  return { token: await newSession(store, sess.user, now) };
}
