import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url'; import {resolve} from 'node:path';
import {eligibility,ready,dailyFull,weeklyFull} from '../onayli/donem_politika_aday.mjs';
const [base,candidate]=process.argv.slice(2); const imp=(r,f)=>import(pathToFileURL(resolve(r,f)));
const {SOZ:old,soz:oldSoz}=await imp(base,'js/npc-soz.js');
const {SOZ,soz}=await imp(candidate,'js/npc-soz.js');
const {forceLang}=await imp(candidate,'js/i18n.js');
const {QUESTS,UNLOCK}=await imp(candidate,'shared/content.js');
const {WEEKLY,MONTHLY}=await imp(candidate,'shared/meta.js');
const {stageOpen}=await imp(candidate,'shared/calc.js');
const {stageDef,ZONES,STAGES_PER_ZONE}=await imp(candidate,'shared/zones.js');
const {newPlayer}=await imp(candidate,'shared/state.js');
const tests=[];const test=(name,fn)=>{try{fn();tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,error:String(e)})}};
const bossIds=ZONES.flatMap(z=>Array.from({length:STAGES_PER_ZONE},(_,i)=>`${z.id}-${i+1}`)).filter(id=>stageDef(id)?.kind==='boss');
const d=QUESTS.map(q=>q.id),w=WEEKLY.map(q=>q.id),m=MONTHLY.map(q=>q.id);
const full=ids=>Object.fromEntries(ids.map(id=>[id,true]));
test('NPC all previous roles unchanged',()=>{for(const k in old)assert.deepEqual(SOZ[k],old[k]);assert.equal(Object.keys(SOZ).length,Object.keys(old).length+1)});
test('existing Halvor identity unchanged',()=>assert.equal(SOZ['merchant:ocak'].ad,old['merchant:sancak'].ad));
for(const kind of ['selamlama','basari','basarisizlik']){
 test('Kragmir TR '+kind,()=>{forceLang('tr');for(let i=0;i<30;i++)assert(SOZ['merchant:ocak'][kind].includes(soz('merchant',kind,'ocak')))});
 test('Elentha TR '+kind,()=>{forceLang('tr');assert(old['merchant:sancak'][kind].includes(soz('merchant',kind,'sancak')))});
 test('EN existing fallback '+kind,()=>{forceLang('en');assert.equal(soz('merchant',kind,'ocak'),null);assert.equal(soz('merchant',kind,'sancak'),null)});
}
for(const faction of ['sancak','ocak'])for(const cls of ['warrior','rogue','mage','priest']){
 test(faction+'/'+cls+' structural eligibility actual stage gate',()=>{
  const p=newPlayer({name:'Test Kahraman',faction,cls},Date.UTC(2026,10,26));
  const locks=()=>({arena:p.lvl<UNLOCK.arena,boss:!bossIds.some(id=>stageOpen(p,id,0))});
  assert.deepEqual(eligibility(d,locks()),d.filter(x=>!['arena','boss'].includes(x)));
  const first=bossIds[0];const [z,n]=first.split('-').map(Number);p.stages[`${z}-${n-1}`]=1;
  assert(eligibility(d,locks()).includes('boss'));p.lvl=12;assert.deepEqual(eligibility(d,locks()),d);
  assert.deepEqual(eligibility(d,{boss:true,arena:true},true),d);
 });
}
for(const [label,ids] of [['daily',d],['weekly',w],['monthly',m]]){
 const req=eligibility(ids,{arena:true,boss:true});const claimed=full(req);
 test(label+' locked tasks only excluded',()=>assert(ready(req,claimed)));
 test(label+' no bypass of available forge',()=>assert(!ready(req,{...claimed,up:false})));
 test(label+' no bypass of available PvP',()=>assert(!ready(ids,{...full(ids),arena:false})));
 test(label+' no repeat bonus',()=>assert(!ready(req,claimed,true)));
 test(label+' legacy strict',()=>assert(!ready(eligibility(ids,{arena:true,boss:true},true),claimed)));
 test(label+' empty set cannot claim',()=>assert(!ready([],{})));
}
test('partial bonus does not grant permanent daily milestone',()=>assert(!dailyFull(d,full(eligibility(d,{arena:true})),true)));
test('strict daily completion after partial bonus counts once',()=>{assert(dailyFull(d,full(d),true));assert(!dailyFull(d,full(d),true,true))});
test('weekly strict needs five strict daily completions',()=>{assert(!weeklyFull(w,full(w),true,4));assert(weeklyFull(w,full(w),true,5));assert(!weeklyFull(w,full(w),true,5,true))});
console.log(JSON.stringify({firstBoss:bossIds[0],arenaUnlock:UNLOCK.arena,tests,total:tests.length,passed:tests.filter(t=>t.ok).length},null,2)); if(tests.some(t=>!t.ok))process.exitCode=1;
