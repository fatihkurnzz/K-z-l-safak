import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const [base,candidate]=process.argv.slice(2); if(!base||!candidate) throw new Error('usage: node --experimental-default-type=module kabul.mjs BASE_ROOT PATCHED_ROOT');
const imp=(root,file)=>import(pathToFileURL(resolve(root,file)));
const old=await imp(base,'shared/anagorev.js');
const {MQ,MQ_BY,mqProg,mqState,mqNext,mqCanGo,mqMinLevel,MQ_WORLD}=await imp(candidate,'shared/anagorev.js');
const {newPlayer}=await imp(candidate,'shared/state.js');
const {stageDef,ZONES,zoneNormals,MOBS}=await imp(candidate,'shared/zones.js');
const {soloWaves}=await imp(candidate,'shared/solo.js');
const {merchantShelves,NPC_HANDLERS}=await imp(candidate,'shared/npc.js');
const {PAPER_IDS,itemBase}=await imp(candidate,'shared/items.js');
const {QUESTS}=await imp(candidate,'shared/content.js');
const {WEEKLY,MONTHLY,ACH_BY}=await imp(candidate,'shared/meta.js');
const {DESTAN_BY}=await imp(candidate,'shared/destan.js');
let results=[];const test=(name,fn)=>{try{fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}};
const asyncTest=async(name,fn)=>{try{await fn();results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}};
const fresh=(faction='sancak',cls='warrior')=>newPlayer({name:'Test Kahraman',faction,cls},Date.UTC(2026,10,26));
const pre=(p,id)=>{p.mq={done:Object.fromEntries(MQ_BY[id].pre.map(x=>[x,1]))};return p};
const ancestors=(id,path=[])=>{assert(!path.includes(id),'cycle '+path+' '+id);const n=MQ_BY[id];assert(n);return new Set(n.pre.flatMap(k=>[k,...ancestors(k,[...path,id])]))};
test('64 unique identities',()=>assert.equal(new Set(MQ.map(n=>n.id)).size,64));
for(const n of MQ){test(n.id+' reward and position unchanged',()=>{const o=old.MQ_BY[n.id];assert.deepEqual([n.ch,n.pos,n.reward],[o.ch,o.pos,o.reward])});test(n.id+' graph acyclic',()=>ancestors(n.id));}
const gates=['m05','m13','m15','m17','m26','m46'];
for(const id of gates)test('final requires '+id,()=>assert(ancestors('m56').has(id)));
for(const id of ['m16','m27','m42','m54','m64','m34','m55'])test('final not gated by '+id,()=>assert(!ancestors('m56').has(id)));
for(const [id,need] of [['m26',100],['m46',250],['m61',500]])test(id+' target',()=>assert.equal(MQ_BY[id].need,need));
for(const f of ['sancak','ocak'])for(const cls of ['warrior','rogue','priest','mage']){
 const label=f+'/'+cls;
 test(label+' unsuccessful forge counts',()=>{const p=pre(fresh(f,cls),'m05');assert.equal(mqState(p,MQ_BY.m05),'open');p.stats.upFail=1;assert.equal(mqState(p,MQ_BY.m05),'ready');assert.equal(p.stats.upOk,0)});
 test(label+' PvP loss counts, victory not required',()=>{const p=pre(fresh(f,cls),'m17');p.lvl=12;p.arena.losses=2;assert.equal(mqState(p,MQ_BY.m17),'open');p.arena.losses=3;assert.equal(mqState(p,MQ_BY.m17),'ready');assert.equal(p.arena.wins,0)});
 test(label+' clan proof and level',()=>{const p=pre(fresh(f,cls),'m15');assert.equal(mqState(p,MQ_BY.m15),'open');assert(!mqCanGo(p,MQ_BY.m15));p.lvl=20;assert(mqCanGo(p,MQ_BY.m15));p.clan='fixture';assert.equal(mqState(p,MQ_BY.m15),'ready');p.clan=null;p.ach.c.clan=1;assert.equal(mqState(p,MQ_BY.m15),'ready')});
 test(label+' final gates actually checked',()=>{const p=pre(fresh(f,cls),'m56');p.stages['4-25']=3;assert.equal(mqState(p,MQ_BY.m56),'ready');for(const id of gates){delete p.mq.done[id];assert.equal(mqState(p,MQ_BY.m56),'locked');p.mq.done[id]=1}});
 test(label+' old already-claimed reward never reopens',()=>{const p=fresh(f,cls);p.mq={done:{m56:1,m05:1,m43:1}};for(const id of ['m56','m05','m43'])assert.equal(mqState(p,MQ_BY[id]),'done')});
 await asyncTest(label+' real mq.claim once',async()=>{const p=pre(fresh(f,cls),'m05');p.stats.upFail=1;const before=p.stones[0];await MQ_WORLD['mq.claim']({},p,{id:'m05'});assert.equal(p.stones[0],before+2);await assert.rejects(MQ_WORLD['mq.claim']({},p,{id:'m05'}));assert.equal(p.stones[0],before+2)});
 test(label+' kill progress cumulative',()=>{for(const [id,need] of [['m26',100],['m46',250],['m61',500]]){const p=pre(fresh(f,cls),id);p.codex={bandicoot:{k:need-1,d:{}}};assert.equal(mqProg(p,MQ_BY[id]),need-1);assert.equal(mqState(p,MQ_BY[id]),'open');p.codex.bandicoot.k+=1;assert.equal(mqState(p,MQ_BY[id]),'ready')}});
 test(label+' Destan gate and completed earlier',()=>{const p=pre(fresh(f,cls),'m32');p.lvl=25;p.destan={done:{1:1,2:1,3:1},pz:{}};assert(mqCanGo(p,MQ_BY.m32));p.destan.done[4]=1;assert.equal(mqState(p,MQ_BY.m32),'ready');p.mq.done.m32=1;assert.equal(mqState(p,MQ_BY.m32),'done')});
 test(label+' main next outranks optional reward',()=>{const p=fresh(f,cls);p.mq={done:{m01:1}};p.ach.c.equip=1;assert.equal(mqState(p,MQ_BY.m02),'ready');assert.equal(mqNext(p).id,'m04')});
}
// Only a source-model path: no actual combat, market or clan transport.
let natural=[],sum=0;for(let z=1;z<=4;z++)for(let n=1;n<=25;n++){let st=stageDef(`${z}-${n}`);sum+=soloWaves(st.waves,'stage').flat().length;if(['1-25','2-5','2-15','4-1','4-8','4-25'].includes(st.id))natural.push({stage:st.id,cumulative:sum});}
const creatures=['stegodon','shadow_spectre','mana_spectre','mage_ghost','wandering_knight_ghost','dread_knight'].map(id=>({id,zones:ZONES.filter(z=>zoneNormals(z).includes(id)).map(z=>z.id)}));for(const c of creatures)test(c.id+' dynamic zone pool',()=>assert(c.zones.length>0&&MOBS[c.id]));
const papers=[];for(const f of ['sancak','ocak'])for(const lvl of [1,20,40,65]){const p=fresh(f,'mage');p.lvl=lvl;const list=merchantShelves(p,Date.UTC(2026,10,26)).armors;test(f+' '+lvl+' all paper items on shelves',()=>assert(PAPER_IDS.length===20&&PAPER_IDS.every(id=>list.some(x=>x.b===id))));if(lvl===65)for(const id of PAPER_IDS){const q=fresh(f,'mage');q.lvl=lvl;q.akce=1e9;const row=list.find(x=>x.b===id);test(f+' buy '+id,()=>{NPC_HANDLERS['npc.buy'](q,{id:row.id},{now:Date.UTC(2026,10,26)});assert(q.items.some(x=>x.b===id))})}};
test('last boss name',()=>assert(stageDef('4-25').name.startsWith('Adsız')));test('Marven at stage 20',()=>assert.equal(stageDef('4-20').name,'Mareşal Marven'));
test('achievement kill tiers unchanged',()=>assert.deepEqual(ACH_BY.kills.tiers,[500,5000,30000]));
const groups={};for(const n of MQ)groups[n.group]=(groups[n.group]||0)+1;
console.log(JSON.stringify({tests:results,passed:results.filter(x=>x.ok).length,total:results.length,groups,natural,creatures,paper:PAPER_IDS,graph:MQ.map(({v,...n})=>n)},null,2));if(results.some(x=>!x.ok))process.exitCode=1;
