import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const load=n=>import(pathToFileURL(resolve(process.argv[2],'shared',n+'.js')));
const {NOBET,newDoc,stateOf,credit,chestFor}=await load('nobet');
const {MemoryStore}=await load('memstore'),{dispatch}=await load('world'),{botPlayer}=await load('bots'),{rng}=await load('rng');
const {autoPlay,replay}=await load('battle'),{setupOf}=await load('modes');
let checks=0; const rows=[]; const eq=(a,b)=>{assert.deepEqual(a,b);checks++}; const ok=a=>{assert(a);checks++};
const start=Date.parse('2026-11-27T10:00:00+03:00');
for(const br of ['low','high'])for(const f of ['ocak','sancak'])for(const n of [1,2,4,8]){
 const d=newDoc(br,start);for(let i=1;i<=n;i++)d.reg[i]={nm:'P'+i,f,lvl:br==='high'?65:50,cls:'priest'};
 const ctx={now:start+12*60000,bots:false}; const s=stateOf(d,ctx.now,false);eq(s.bossReady,true);eq(s.waves,0);eq(s.won,false);
 const g=s.P[0];credit(d,ctx,g.id,['1'],{w:1,d:100,lost:0,guard:0,boss:1});let t=stateOf(d,ctx.now,false);
 eq(d.pw[g.id],0);eq(d.by['1'].w,1);eq(t.waves,1);eq(t.bossReady,false);eq(t.won,false);eq(t.over,false);
 for(const g of t.P)credit(d,ctx,g.id,[g.members[0].id],{w:Math.ceil(g.quota),d:100,lost:0,guard:0,boss:0});t=stateOf(d,ctx.now,false);
 eq(t.waves,55);eq(t.won,true);eq(t.over,true);eq(t.bossReady,false);ok(chestFor(d,ctx.now,'1',false).chest);rows.push({br,f,n,waves:t.waves,won:t.won});
}
for(const f of ['ocak','sancak'])for(const lvl of [50,65])for(const boss of [0,1]){
 const store=new MemoryStore(),p=botPlayer(551007,lvl,.95,f);delete p.bot;p.tut.end='skip';p.akce=1000000;p.createdAt=start-864000000;
 const {id}=await store.create('fixture',p);let now=start-60000;let seq=0;const act=(type,args={})=>dispatch(store,id,{type,...args},{now,rand:rng(910000+seq++),dev:false,bots:false});
 await act('nobet.join');const st=(await store.byId(id)).state,key=st.nobet.key;const rec=await store.get('nobet',key);rec.doc.boss=boss;
 ok(await store.commit([{t:'put',coll:'nobet',id:key,doc:rec.doc,ver:rec.ver}])); now=start+12*60000;
 const b=(await act('battle.start',{mode:'nobet'})).result.battle;eq(!!b.waves.flat().find(u=>u.boss),!boss);eq(b.waves.length,boss?3:1);const sim=autoPlay(setupOf(b)), rr=replay(setupOf(b),sim.actions);ok(rr.ok);eq(rr.summary,sim.summary);now+=1000;const result=(await act('battle.finish',{id:b.id,actions:sim.actions})).result;const doc=(await store.get('nobet',key)).doc;eq(doc.pw[0],boss?result.nobet.w:0);eq(doc.boss,boss||result.nobet.boss);eq((await store.byId(id)).state.battle,null);rows.push({f,lvl,bossPreviouslyKilled:!!boss,actualSoloBoss:!!b.waves.flat().find(u=>u.boss),waveCount:b.waves.length,winner:sim.summary.winner,partyWaves:doc.pw[0],bossAfter:doc.boss});
}
// Cooperative room setup uses the same shared state; verify actual room contents at minute twelve.
for(const f of ['ocak','sancak'])for(const lvl of [50,65])for(const boss of [0,1]){
 const store=new MemoryStore(),p=botPlayer(551007,lvl,.95,f);delete p.bot;p.tut.end='skip';p.akce=1000000;p.createdAt=start-864000000;
 const {id}=await store.create('fixture',p);let now=start-60000;let seq=0;const act=(type,args={})=>dispatch(store,id,{type,...args},{now,rand:rng(810000+seq++),dev:false,bots:false});
 await act('nobet.join');const st=(await store.byId(id)).state,key=st.nobet.key;const rec=await store.get('nobet',key);rec.doc.boss=boss;
 ok(await store.commit([{t:'put',coll:'nobet',id:key,doc:rec.doc,ver:rec.ver}])); now=start+12*60000;
 const v=(await act('coop.join')).result;const room=(await store.get('coop',v.id)).doc;eq(room.status,'run');eq(!!room.flags.boss,!boss);eq(room.setup.waves.length,boss?3:1);rows.push({f,lvl,bossPreviouslyKilled:!!boss,actualCoopBoss:!!room.flags.boss,waveCount:room.setup.waves.length});
}
console.log(JSON.stringify({checks,scenarios:rows.length,rows},null,2));
