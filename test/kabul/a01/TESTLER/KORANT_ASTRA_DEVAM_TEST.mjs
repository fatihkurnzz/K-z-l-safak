import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const OLD=process.argv[2], NEW=process.argv[3];
if(!OLD||!NEW) throw Error('Usage: node --experimental-default-type=module TEST.mjs OLD_SOURCE NEW_SOURCE');
async function testRun(){
const load=async(root)=>Object.assign({},...await Promise.all(['game','bots','battle','modes','content','rng'].map(x=>import(pathToFileURL(resolve(root,'shared',x+'.js'))))));
const N=await load(NEW), O=await load(OLD);
const now=Date.parse('2026-11-27T10:00:00+03:00');let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert(x);checks++};
const env=(seed)=>({now,rand:N.rng(seed),dev:false});
function player(L,q,fac,k){let p=N.botPlayer(987650+k*4+(k%4),L,q,fac);delete p.bot;p.tut.end='skip';p.akce=100000;p.createdAt=now-10*86400000;p.clan='fixture';p.daily.day=N.dayKey(now);p.weekly.week=N.weekKey(now);return p;}
function run(M,s){const a=M.autoPlay(s),events=[];const r=M.replay(s,a.actions,(_,es)=>events.push(...es));ok(r.ok);eq(r.summary,a.summary);return {...a,events};}
const rows=[], legacy=[];
for(const L of [40,50,65])for(const q of [.3,.8])for(let k=0;k<16;k++){
 const fac=k%2?'ocak':'sancak',p=player(L,q,fac,k),seed=1928391+L*34931+k*9217+Math.round(q*10),b=N.apply(p,{type:'battle.start',mode:'banner'},env(seed)).battle;
 const s=N.setupOf(b),old={...s,v:10,bannerRounds:false};
 const a=run(O,old),a2=run(N,old);eq(a.summary,a2.summary);eq(a.actions,a2.actions);eq(a.events,a2.events);legacy.push(a.summary.turns);
 const r=run(N,s),z=r.summary,points=z.bannerResults.filter(x=>x==='A').length;
 eq(z.bannerResults.length,3);eq(r.events.filter(e=>e.t==='wave').map(e=>e.n),[0,1,2]);eq(r.events.filter(e=>e.t==='bannerPoint').map(e=>e.winner),z.bannerResults);ok(z.turns<=240);
 const spans=[];let count=0;for(const e of r.events){if(e.t==='turn')count++;if(e.t==='bannerPoint'){spans.push(count);count=0;}}ok(spans.every(n=>n<=80));
 const out=N.apply(p,{type:'battle.finish',id:b.id,actions:r.actions},env(seed+1));eq(out.points,points);eq(out.pointResults,z.bannerResults);eq(out.win,points>=2);eq(out.draw,z.winner==='D');eq(out.loot.filter(x=>x.t==='san').reduce((a,x)=>a+x.n,0),10+20*points);eq(p.pend.war,3*points);eq(p.battle,null);
 const team=s.party.map(x=>({...structuredClone(x),ai:true})),mir={...s,party:team,waves:[team,team,team].map(w=>structuredClone(w))};
 const m0=run(O,{...mir,v:10,bannerRounds:false}),m1=run(N,mir);eq(m1.summary.bannerResults.length,3);ok(m1.summary.turns<=240);
 rows.push({L,q,k,fac,old:a.summary.winner,oldWave:a.summary.wave,new:z.winner,points,turns:z.turns,results:z.bannerResults,mirrorOld:m0.summary.winner,mirrorNew:m1.summary.winner,mirrorResults:m1.summary.bannerResults});
}
// Deterministic boundary reproduction using a real siege snapshot. Last B actor dies to DOT on turn 300 and spawns next wave.
const p=player(65,.8,'ocak',1),sb=N.apply(p,{type:'battle.start',mode:'siege'},env(319791)).battle,ss=N.setupOf(sb);
function edge(M,v){const b=new M.Battle({...structuredClone(ss),v});b.turns=299;const us=b.alive('B'),t=us[0];for(const u of b.units)u.tm=0;for(const u of us.slice(1)) {u.hp=0;u.alive=false;}t.hp=1;t.tm=1000;t.st=[{s:'poison',v:5,t:2}];b.advance();return b.summary();}
const e0=edge(O,10),e1=edge(N,11),e2=edge(N,10);eq(e0,e2);eq(e0.turns,301);eq(e1.turns,300);eq(e1.winner,'B');
// Force 45-action cap in both versions, no changes to saved replay semantics.
for(let k=0;k<32;k++){const p=player(65,.8,k%2?'ocak':'sancak',k),b=N.apply(p,{type:'battle.start',mode:'banner'},env(77331+k)).battle,s=N.setupOf(b);const duel={party:[{...s.party[0],ai:true}],waves:[[s.waves[0][0]]],seed:s.seed,turnCap:45,drawOnCap:true};const a=run(O,{...duel,v:10}),z=run(N,{...duel,v:11});eq(a.summary,z.summary);eq(a.actions,z.actions);ok(z.summary.turns<=45);}
// First control point forced loss, second and third wins: same real battle.start/finish path.
const comeback=player(65,.8,'ocak',6), cb=N.apply(comeback,{type:'battle.start',mode:'banner'},env(234234)).battle;
cb.waves=cb.waves.map((w,i)=>w.map(u=>i===0?{...u,maxHp:1000000,atk:1000000,mag:1000000}:{...u,maxHp:1,atk:1,mag:1,def:0}));
const cr=run(N,N.setupOf(cb));eq(cr.summary.bannerResults,['B','A','A']);const co=N.apply(comeback,{type:'battle.finish',id:cb.id,actions:cr.actions},env(234235));eq(co.win,true);eq(co.points,2);eq(co.loot.filter(x=>x.t==='san').reduce((a,x)=>a+x.n,0),50);eq(comeback.pend.war,6);
return JSON.stringify({checks,comeback:cr.summary.bannerResults,rows,legacy:legacy.length,edge:{old:e0,new:e1},duels:32},null,2);

}

async function holdoutRun(){
const load=async(root)=>Object.assign({},...await Promise.all(['game','bots','battle','modes','content','rng'].map(x=>import(pathToFileURL(resolve(root,'shared',x+'.js'))))));
const M=await load(NEW),O=await load(OLD);
const now=Date.parse('2026-11-27T10:00:00+03:00');let checks=0;const rows=[];const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert(x);checks++};const env=seed=>({now,rand:M.rng(seed),dev:false});
function make(L,q,fac,k){const p=M.botPlayer(51290300+4*k+k%4,L,q,fac);delete p.bot;p.tut.end='skip';p.akce=100000;p.createdAt=now-10*86400000;p.clan='fixture';p.daily.day=M.dayKey(now);p.weekly.week=M.weekKey(now);return p;}
for(const L of [40,50,65])for(const q of [.3,.8])for(let k=0;k<64;k++){
 const fac=k%2?'ocak':'sancak',p=make(L,q,fac,k),seed=(0x9abcdef+L*123491+k*77579+Math.round(q*10))>>>0;
 const b=M.apply(p,{type:'battle.start',mode:'banner'},env(seed)).battle,s=M.setupOf(b),team=s.party.map(u=>({...structuredClone(u),ai:true}));
 const m={...s,party:team,waves:[team,team,team].map(w=>structuredClone(w))};
 for(const [name,v,br,root] of [['old',10,false,O],['candidate',11,true,M]]){const f={...m,v,bannerRounds:br},r=root.autoPlay(f),rr=root.replay(f,r.actions);ok(rr.ok);eq(rr.summary,r.summary);ok(r.summary.turns<=240);if(br)eq(r.summary.bannerResults.length,3);rows.push({name,L,q,k,fac,winner:r.summary.winner,turns:r.summary.turns,points:r.summary.bannerResults??null});}
 // Real pre-update saved snapshot must settle exactly as before (both engine and game contract).
 if(k<4){const a=structuredClone(p),z=structuredClone(p);a.battle.eng=10;delete a.battle.opts.bannerRounds;z.battle=structuredClone(a.battle);const r=O.autoPlay(O.setupOf(a.battle));eq(O.apply(a,{type:'battle.finish',id:a.battle.id,actions:r.actions},env(seed+1)),M.apply(z,{type:'battle.finish',id:z.battle.id,actions:r.actions},env(seed+1)));eq(a,z);}
}
return JSON.stringify({checks,rows},null,2);

}

async function non_bannerRun(){
async function loadRoot(root){return Object.assign({},...await Promise.all(['bots','paths','content','game','modes','battle','rng','zones','avci','rules','calc','pvp','yemin'].map(n=>import(pathToFileURL(resolve(root,'shared',n+'.js'))))));}
const A=await loadRoot(OLD),B=await loadRoot(NEW);const now=Date.parse('2026-11-28T13:00:00+03:00');let checks=0;const rows=[];const eq=(x,y)=>{assert.deepEqual(x,y);checks++},ok=x=>{assert(x);checks++};
function make(path,L,q,fac,n){for(let j=0;j<100;j++){let p=A.botPlayer(973000+n*400+j*4+A.CLASS_KEYS.indexOf(A.PATHS[path].cls),L,q,fac);if(p.heroes.h0.path!==path)continue;delete p.bot;p.tut.end='skip';p.energy=200;p.pots={hp:2,mp:2};p.seals=2;p.clan='fixture';p.premium={tier:n%4,until:now+86400000};return p;}throw Error('path');}
const stage=(L,kind)=>A.ZONES.flatMap(z=>Array.from({length:25},(_,i)=>A.stageDef(`${z.id}-${i+1}`))).filter(d=>d.kind===kind).sort((a,b)=>Math.abs(a.lvl-L)-Math.abs(b.lvl-L))[0];
function setup(p,mode,L,n){let args={mode};if(mode.startsWith('stage-')){let d=stage(L,mode.split('-')[1]),[z,k]=d.id.split('-').map(Number);p.stages={};if(k>1)p.stages[`${z}-${k-1}`]=3;else if(z>1)p.stages[`${z-1}-25`]=3;if(mode==='stage-mob'&&n%2)p.stages[d.id]=3;args={mode:'stage',stage:d.id};}else if(mode==='arena'||mode==='live'){let f=p.faction==='sancak'?'ocak':'sancak';let o=A.botParty(98762+n,L,.8,f,'pvp');let opp={...o,id:`bot:fixture-${n}`,faction:f,rating:1000,name:'Rakip'};p.arena.opp=[opp];p.arena.liveOpp=opp;if(mode==='arena')args.opp=0;}else if(mode==='destan'){args.ch=1;}else if(mode==='well'){args.route=[n&1,n>>1&1,n>>2&1];}return args;}
function run(M,p0,args,seed){const p=structuredClone(p0),env={now,rand:M.rng(seed),dev:false};const b=M.apply(p,{type:'battle.start',...args},env).battle;const sim=M.autoPlay(M.setupOf(b)),rr=M.replay(M.setupOf(b),sim.actions);ok(rr.ok);eq(rr.summary,sim.summary);ok(sim.summary.turns<=b.turnCap);if(['arena','live'].includes(args.mode))eq(b.turnCap,45);let out=M.apply(p,{type:'battle.finish',id:b.id,actions:sim.actions},{...env,rand:M.rng(seed+303)});eq(p.battle,null);const snapshot=structuredClone(p);assert.throws(()=>M.apply(p,{type:'battle.finish',id:b.id,actions:sim.actions},env),e=>e.code==='no-battle');checks++;eq(p,snapshot);return {p,b,sim,out};}

for(let n=0;n<2;n++)for(const path of Object.keys(A.PATHS))for(const fac of ['sancak','ocak']){let L=n===0?40:65;const p0=make(path,L,n%2?.65:1,fac,n);for(const mode of ['stage-mob','stage-gate','stage-boss','depth','rift','seal','baskin','anit','siege','arena','live','destan','well',...(L===65?['kule']:[])]){const p=structuredClone(p0),args=setup(p,mode,L,n),seed=193870+n*113+L;const a=run(A,p,args,seed),b=run(B,p,args,seed);const oldVersion=b.b.eng;b.b.eng=a.b.eng;eq(a.b,b.b);b.b.eng=oldVersion;const same=JSON.stringify(a.sim)===JSON.stringify(b.sim);if(same){eq(a.out,b.out);eq(a.p,b.p);}else{ok(a.sim.summary.turns>a.b.turnCap);ok(b.sim.summary.turns<=b.b.turnCap);}rows.push({mode,L,n,path,fac,same,win:b.out.win,draw:!!b.out.draw,turns:b.sim.summary.turns,xp:b.out.xp,akce:b.out.akce});}}
return JSON.stringify({checks,rows},null,2);

}

console.log(JSON.stringify({targeted:JSON.parse(await testRun()),holdout:JSON.parse(await holdoutRun()),nonBanner:JSON.parse(await non_bannerRun())},null,2));
