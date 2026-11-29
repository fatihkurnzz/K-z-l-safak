import assert from 'node:assert/strict';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const M=Object.assign({},...await Promise.all(['content','items','state','game','util','realm'].map(x=>import(pathToFileURL(resolve(process.argv[2],'shared',x+'.js'))))));
let checks=0,oddsCases=0,actual=0,rejected=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};const ok=x=>{assert(x);checks++};
const bases=M.allBases(),reps=new Map();
for(const b of bases)for(const g of [0,1,2]){
 const base={b,g,p:M.minPlus(b)};const k=[M.itemBase(b).kind,M.gradeOf(b,g),M.maxPlusOf(base)].join(':');if(!reps.has(k))reps.set(k,base);
 for(let p=M.minPlus(b);p<=M.maxPlusOf(base);p++)for(const charm of [false,true])for(const ember of [false,true])for(const fog of [false,true]){const o=M.upOdds({...base,p},{charm,ember,fog});oddsCases++;ok(Math.abs(o.ok+o.stay+o.drop+o.brk-1)<1e-10);eq(o.brk,0);if(p<=5||charm)eq(o.drop,0);else if(p<M.maxPlusOf(base))eq(o.stay,0);}
}
eq(M.SAFE_PLUS,5);eq(M.GAME.maxLevel,65);eq(M.PREMIUM.map(x=>x.xp),[0,.1,.27,.47]);eq(M.PREMIUM.map(x=>x.akce),[0,.1,.2,.3]);eq(M.PREMIUM.map(x=>x.mine),[1,1.05,1.1,1.15]);
const times={};for(let i=0;i<2400&&Object.keys(times).length<2;i++){let t=Date.UTC(2026,10,27)+i*3600000;times[M.fogNow(t)?'fog':'dry']=t;}eq(Object.keys(times).length,2);
for(const base of reps.values())for(const faction of ['sancak','ocak'])for(const [weather,now] of Object.entries(times))for(let plus=M.minPlus(base.b);plus<=M.maxPlusOf(base);plus++)for(const charm of [false,true])for(const ember of [false,true]){
 const mk=()=>{const p=M.newPlayer({name:'Ors Test',faction,cls:'warrior'},now);p.lvl=65;p.tut.end='skip';p.akce=1e8;p.stones=[100,100,100];p.charms=10;p.embers=10;const it=M.addItem(p,base.b,base.g,{p:plus});return {p,it}};
 const o=M.upOdds({...base,p:plus},{charm,ember,fog:weather==='fog'});let code=plus===M.maxPlusOf(base)?'max-plus':charm&&plus<=5?'charm-useless':ember&&M.UP_CHANCE[plus]>=1?'ember-useless':null;
 for(const rand of [0,Math.max(0,o.ok-1e-10),Math.min(o.ok,1-1e-10),1-1e-10]){
 const {p,it}=mk(),snap=[p.akce,...p.stones,p.charms,p.embers,it.p,p.items.length];const act={type:'anvil.upgrade',id:it.id,charm,ember};
 if(code){assert.throws(()=>M.apply(p,act,{now,rand:()=>rand}),e=>e.code===code);checks++;eq([p.akce,...p.stones,p.charms,p.embers,it.p,p.items.length],snap);rejected++;continue;}
 const g=M.stoneGrade(it),fee=M.upFee(it,p),need=M.UP_STONES[plus],expected=rand<o.ok?'ok':o.drop>0?'drop':o.safe?'safe':'fail';let calls=0;const res=M.apply(p,act,{now,rand:()=>{calls++;return rand;}});actual++;eq(calls,1);eq(res.out,expected);eq(res.plus,expected==='ok'?plus+1:expected==='drop'?plus-1:plus);eq(it.p,res.plus);eq(p.items.length,snap[7]);eq(p.akce,snap[0]-fee);eq(p.stones[g],100-need);eq(p.charms,10-Number(charm));eq(p.embers,10-Number(ember));eq(res.odds,o);eq(res.fee,fee);eq(res.stones,need);
 }
}
console.log(JSON.stringify({status:'PASS',bases:bases.length,representativeTypes:reps.size,oddsCases,actual,rejected,checks,scope:'All item bases odds; representative item types/rarities/caps actual handler, both factions, fog/dry, all legal plus values, both consumables and exact probability boundaries; local JS only.'},null,2));
