import assert from 'node:assert/strict';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const load=n=>import(pathToFileURL(resolve(process.argv[2],'shared',n+'.js')));
const {newDoc,stateOf,credit,chestFor,NOBET}=await load('nobet');const {MemoryStore}=await load('memstore'),{dispatch}=await load('world'),{botPlayer}=await load('bots'),{rng}=await load('rng');const {autoPlay}=await load('battle'),{setupOf}=await load('modes');
let checks=0;const rows=[];const eq=(a,b)=>{assert.deepEqual(a,b);checks++};const ok=a=>{assert(a);checks++};const near=(a,b)=>ok(Math.abs(a-b)<1e-6);const start=Date.parse('2026-11-27T10:00:00+03:00'),end=start+900000;const ctx={now:start+12*60000,bots:false};
for(const br of ['low','high'])for(const n of [1,2,9,10,11,12,20,50,100])for(const failed of [false,true]){
 const d=newDoc(br,start);for(let i=0;i<n;i++)d.reg['p'+i]={nm:'P'+i,f:i%2?'ocak':'sancak',lvl:br==='low'?50:65,cls:'priest'};
 if(failed&&n>1){d.pl[0]=3;d.pw[0]=1;}
 let s=stateOf(d,ctx.now,false);eq(s.P.length,n);near(s.P.reduce((a,g)=>a+g.quota,0),54);
 for(const g of s.P.filter(x=>!x.failed))credit(d,ctx,g.id,[g.members[0].id],{w:Math.ceil(g.quota),d:100,lost:0,guard:0,boss:0});
 s=stateOf(d,ctx.now,false);eq(s.waves,54);eq(s.quotasDone,true);eq(s.won,false);const g=s.P.find(x=>!x.failed);credit(d,ctx,g.id,[g.members[0].id],{w:1,d:100,lost:0,guard:0,boss:1});eq(stateOf(d,ctx.now,false).waves,55);eq(stateOf(d,ctx.now,false).won,true);ok(chestFor(d,ctx.now,g.members[0].id,false).chest);
 const snap=structuredClone(d);eq(credit(d,ctx,g.id,[g.members[0].id],{w:1,d:100,lost:0,guard:0,boss:1}),false);eq(d,snap);d.end=ctx.now;const final=structuredClone(d);eq(credit(d,ctx,g.id,[g.members[0].id],{w:3,d:1000,lost:1,guard:1,boss:0}),false);eq(d,final);rows.push({type:'quota',br,n,failed,waves:55});
}
for(const br of ['low','high'])for(const f of ['ocak','sancak']){
 const d=newDoc(br,start);d.reg.a={nm:'A',f,lvl:br==='low'?50:65,cls:'priest'};const R={w:0,d:0,lost:0,guard:1,boss:0};for(const [minute,expected] of [[4,0],[5,1],[5,1],[9,1],[10,2],[10,2]]){credit(d,{now:start+minute*60000,bots:false},0,['a'],R);eq(d.buffs,expected);} rows.push({type:'guard',br,f});
 const store=new MemoryStore(),p=botPlayer(551007,br==='low'?50:65,.95,f);delete p.bot;p.tut.end='skip';p.akce=1000000;p.createdAt=start-864000000;const {id}=await store.create('fixture',p);let seq=0;const act=(type,args={},now=start+1000)=>dispatch(store,id,{type,...args},{now,rand:rng(910000+seq++),dev:false,bots:false});await act('nobet.join',{},start-60000);const key=(await store.byId(id)).state.nobet.key;let rec=await store.get('nobet',key);rec.doc.boss=1;rec.doc.pw[0]=54;rec.doc.by[id]={w:54,d:10000,lost:0};rec.doc.end=start+720000;ok(await store.commit([{t:'put',coll:'nobet',id:key,doc:rec.doc,ver:rec.ver}]));const before=(await store.byId(id)).state;const results=await Promise.allSettled([act('nobet.claim',{},end),act('nobet.claim',{},end)]);eq(results.filter(r=>r.status==='fulfilled').length,1);eq(results.filter(r=>r.status==='rejected')[0].reason.code,'claimed');const after=(await store.byId(id)).state;eq(after.akce-before.akce,60000);eq(after.yakut-before.yakut,40);eq(after.nobet.got,1);rows.push({type:'claim_race',br,f,claims:1});
}
console.log(JSON.stringify({checks,scenarios:rows.length,rows},null,2));
