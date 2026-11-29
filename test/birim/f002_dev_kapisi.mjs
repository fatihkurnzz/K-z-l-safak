// F-002: geliştirici işlemleri yalnız env.dev ile çalışır; mağaza profilinde yerel arka uç env.dev=false verir (js/api.js).
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const K = path.resolve(process.argv[2] || 'oyun-son'); const imp = f => import(pathToFileURL(path.join(K, f)));
const { MemoryStore } = await imp('shared/memstore.js'), { dispatch } = await imp('shared/world.js'), { charOp } = await imp('shared/account.js');
const st = new MemoryStore(), env = dev => ({ now: Date.UTC(2026, 10, 29), rand: Math.random, dev, bots: false });
const { id } = await charOp(st, 'k', 'char.create', { name: 'Kapici', race: 'sancak', cls: 'warrior', gender: 'm' }, env(false));
let n = 0;
for (const a of [{ type: 'dev.level', lvl: 50 }, { type: 'dev.energy' }, { type: 'dev.give' }, { type: 'dev.gear' }, { type: 'dev.premium' }]) {
  await assert.rejects(() => dispatch(st, +id, a, env(false)), e => e.code === 'forbidden' || e.code === 'bad-action', a.type); n++; }
const r = await dispatch(st, +id, { type: 'dev.level', lvl: 20 }, env(true)); assert.equal(r.state.lvl, 20); n++;
const api = fs.readFileSync(path.join(K, 'js/api.js'), 'utf8');
assert.match(api, /dev: !storeBuild\(\)/); assert.match(api, /devUI = \(\) => !storeBuild\(\) && \(LOCAL \|\| DEV\)/); n += 2;
console.log(JSON.stringify({ status: 'PASS', checks: n }));
