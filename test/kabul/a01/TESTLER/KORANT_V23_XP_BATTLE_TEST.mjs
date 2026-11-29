import assert from 'node:assert/strict';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));const M=Object.assign({},...await Promise.all(['content','state','modes','game','rng','battle','zones','realm'].map(load)));
const now=Date.parse('2026-12-01T00:00:00+03:00');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};const rows=[];
for(const faction of ['sancak','ocak'])for(const cls of ['warrior','rogue','mage','priest'])for(const repeat of [false,true])for(const tier of [0,1,2,3])for(const expired of [false,true]){
const p=M.newPlayer({name:'XP Test',faction,cls},now);p.tut.end='skip';p.lvl=20;p.premium={tier,until:now+(expired?-1:86400000)};if(repeat)p.stages['1-1']=3;
const b=M.apply(p,{type:'battle.start',mode:'stage',stage:'1-1'},{now,rand:M.rng(123)}).battle;const s=M.setupOf(b),sim=M.autoPlay(s);eq(sim.summary.winner,'A');eq(M.replay(s,sim.actions).ok,true);const out=M.apply(p,{type:'battle.finish',id:b.id,actions:sim.actions},{now,rand:M.rng(456)});
const raw=repeat?M.repeatStageXp(M.stageDef('1-1')):sim.summary.kills.reduce((a,k)=>a+M.mobXp(k.lvl,k.rank)*(k.xr>0?k.xr:1),0);const expected=Math.round(M.withPct(Math.round(raw*(1+M.PREMIUM[expired?0:tier].xp)),M.stageXpPct(now)));eq(out.xp,expected);eq(p.xp,expected);eq(p.battle,null);rows.push({faction,cls,repeat,tier,expired,xp:out.xp});
}
console.log(JSON.stringify({status:'PASS',checks,battles:rows.length,rows,scope:'Real stage start/autoPlay/replay/finish. Level 20 fixture, stage 1-1, first/repeat, four classes, two factions, four tiers, active/expired.'},null,2));
