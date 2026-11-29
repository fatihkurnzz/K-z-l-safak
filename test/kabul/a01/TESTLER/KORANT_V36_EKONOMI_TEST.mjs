import assert from 'node:assert/strict';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),load=n=>import(pathToFileURL(resolve(root,'shared',n+'.js')));
const {MemoryStore}=await load('memstore'),{dispatch}=await load('world'),{newPlayer}=await load('state'),{rng}=await load('rng'),{MINE,PREMIUM,QUESTS,QUEST_ALL,FACTION_BONUS,withPct}=await load('content'),{mineStock}=await load('calc'),{WEEKLY,MONTHLY,WEEKLY_ALL,MONTHLY_ALL}=await load('meta'),{RULES}=await load('rules'),{setupOf}=await load('modes'),{autoPlay,replay}=await load('battle'),{mobAkce,stageDef}=await load('zones'),{stageAkcePct}=await load('realm');
let checks=0,seq=0;const rows=[];const eq=(a,b)=>{assert.deepEqual(a,b);checks++},ok=x=>{assert(x);checks++};
const H=3600000,D=24*H,now=Date.parse('2026-12-01T12:00:00+03:00');
const W={akce:'akce',yakut:'yakut',energy:'energy',san:'san',ore:'ore',charm:'charms',seal:'seals',ember:'embers',dust:'toz'};
function wallet(p){return {...Object.fromEntries(Object.values(W).map(k=>[k,p[k]||0])),stones:[...p.stones]}}
function verifyLoot(a,b,loot){const w=wallet(a);for(const d of loot||[]){if(d.t==='stone')w.stones[d.g]+=d.n;else if(W[d.t])w[W[d.t]]+=d.n;}eq(wallet(b),w)}
async function fixture(f,t,expired,configure=()=>{},at=now){let store=new MemoryStore(),p=newPlayer({name:'Eco Test',faction:f,cls:'warrior'},at-10*D);p.tut.end='skip';p.lvl=65;p.akce=1000000;p.energy=120;p.energyAt=at;p.premium={tier:t,until:expired?at:at+D};const {tick}=await load('state');tick(p,at);configure(p);const {id}=await store.create('eco',p);const get=async()=>(await store.byId(id)).state;const act=(type,args={},time=at,seed=123)=>dispatch(store,id,{type,...args},{now:time,rand:rng(seed),dev:false,bots:false});return {get,act,store,id};}
async function race(F,type,args={},expected=1,count=3,at){const rr=await Promise.allSettled(Array.from({length:count},()=>F.act(type,args,at)));const yes=rr.filter(r=>r.status==='fulfilled');eq(yes.length,expected);ok(rr.filter(r=>r.status==='rejected').every(r=>r.reason.code));return {yes:yes.map(r=>r.value.result),no:rr.filter(r=>r.status==='rejected').map(r=>r.reason.code)}}
eq(PREMIUM.map(x=>x.akce),[0,.1,.2,.3]);eq(PREMIUM.map(x=>x.mine),[1,1.05,1.1,1.15]);eq(PREMIUM.map(x=>x.xp),[0,.1,.27,.47]);
for(const f of ['sancak','ocak'])for(const t of [0,1,2,3])for(const exp of [false,true])for(const l of [1,5,10]){
 const F=await fixture(f,t,exp,p=>{p.mine={lvl:l,at:now-12*H};p.ore=0});let a=await F.get(),stock=mineStock(a,now);ok(stock>0);let r=await race(F,'mine.collect');eq(r.yes[0].ore,stock);eq(r.no.sort(),['empty','empty']);let b=await F.get();eq(b.ore,stock);eq(b.mine.at,now);eq(b.daily.q.collect,1);eq(b.weekly.q.collect,1);eq(b.monthly.q.collect,1);eq(b.akce,a.akce);
 a=b;r=await race(F,'mine.trade',{k:'akce',n:stock});eq(r.no.sort(),['no-ore','no-ore']);b=await F.get();eq(b.ore,0);eq(b.akce-a.akce,stock*4);eq(b.stones,a.stones);rows.push({kind:'mine_collect_trade_race',f,t,exp,l,stock,akce:stock*4});
}
for(const f of ['sancak','ocak'])for(const l of [1,5,9,10])for(const balance of ['exact','short']){
 const F=await fixture(f,0,false,p=>{p.mine.lvl=l;p.akce=MINE.upCost(l)-(balance==='short'?1:0)});const a=await F.get();let r=await race(F,'mine.upgrade',{},l<10&&balance==='exact'?1:0);const b=await F.get();eq(b.mine.lvl,l+(r.yes.length?1:0));eq(b.akce,a.akce-(r.yes.length?MINE.upCost(l):0));rows.push({kind:'mine_upgrade_race',f,l,balance,success:r.yes.length});
}
for(const f of ['sancak','ocak'])for(const k of ['akce','stone0','stone1'])for(const n of [1,100,100000]){
 const T=MINE.trade[k];const F=await fixture(f,0,false,p=>{p.ore=T.ore*n});const a=await F.get();const r=await race(F,'mine.trade',{k,n});const b=await F.get();eq(b.ore,0);const w=wallet(a);w.ore=0;if(T.give.t==='stone')w.stones[T.give.g]+=T.give.n*n;else w.akce+=T.give.n*n;eq(wallet(b),w);rows.push({kind:'mine_conversion_race',f,k,n});
}
for(const f of ['sancak','ocak'])for(const args of [{k:'__proto__',n:1},{k:'constructor',n:1},{k:'akce',n:0},{k:'akce',n:-1},{k:'akce',n:1.1},{k:'akce',n:'1'},{k:'akce',n:100001}]){const F=await fixture(f,0,false,p=>p.ore=1000000);const a=await F.get();await assert.rejects(F.act('mine.trade',args),e=>e.code==='bad-trade');checks++;eq(await F.get(),a);rows.push({kind:'invalid_trade',f,args});}
for(const f of ['sancak','ocak'])for(const [period,defs,type,bonus,all] of [['daily',QUESTS,'quest.claim','quest.bonus',[QUEST_ALL]],['weekly',WEEKLY,'weekly.claim','weekly.bonus',WEEKLY_ALL],['monthly',MONTHLY,'monthly.claim','monthly.bonus',MONTHLY_ALL]]){
 const F=await fixture(f,0,false,p=>{p[period].q=Object.fromEntries(defs.map(q=>[q.key,q.need]));p[period].bonusRequired=defs.map(q=>q.id)});
 const blocked=await race(F,bonus,{},0);ok(blocked.no.every(x=>x==='not-done'));
 for(const q of defs){const a=await F.get(),r=await race(F,type,{id:q.id});eq(r.no.sort(),['claimed','claimed']);eq(r.yes[0].loot,[q.reward]);verifyLoot(a,await F.get(),r.yes[0].loot);rows.push({kind:'period_claim_race',f,period,id:q.id});}
 const a=await F.get(),r=await race(F,bonus);eq(r.yes[0].loot,all);verifyLoot(a,await F.get(),r.yes[0].loot);eq(r.no.sort(),['claimed','claimed']);rows.push({kind:'period_bonus_race',f,period});
}
for(const f of ['sancak','ocak'])for(const t of [0,1,2,3]){
 const F=await fixture(f,t,false);let a=await F.get(),r=await race(F,'daily.gift');eq(r.no.sort(),['claimed','claimed']);eq(r.yes[0].loot,[{t:'akce',n:RULES.gift.akce(a.lvl)},{t:'energy',n:RULES.gift.energy},{t:'yakut',n:RULES.gift.yakut}]);verifyLoot(a,await F.get(),r.yes[0].loot);const midnight=Date.parse('2026-12-02T00:00:00+03:00');r=await race(F,'daily.gift',{},1,3,midnight);eq(r.no.sort(),['claimed','claimed']);rows.push({kind:'daily_gift_day_boundary',f,t});
}
// Actual stage settlement, not synthesized rewards. Same id submitted concurrently.
for(const f of ['sancak','ocak'])for(const t of [0,1,2,3])for(const exp of [false,true])for(const repeat of [false,true]){
 const F=await fixture(f,t,exp,p=>{p.lvl=20;if(repeat)p.stages['1-1']=3});const {battle:b}=(await F.act('battle.start',{mode:'stage',stage:'1-1'})).result;const s=setupOf(b),sim=autoPlay(s);eq(sim.summary.winner,'A');eq(replay(s,sim.actions).ok,true);const a=await F.get(),r=await race(F,'battle.finish',{id:b.id,actions:sim.actions}),v=r.yes[0],after=await F.get();eq(after.battle,null);eq(after.akce-a.akce,v.akce+(v.loot||[]).filter(x=>x.t==='akce').reduce((s,x)=>s+x.n,0));const raw=sim.summary.kills.reduce((s,k)=>s+mobAkce(k.lvl,k.rank)*(k.xr>0?k.xr:1),0);const def=stageDef('1-1');const expected=Math.round(withPct(Math.round(withPct(Math.round(raw*(1+PREMIUM[exp?0:t].akce)),stageAkcePct(now)))+(repeat?0:50*def.lvl),FACTION_BONUS[f].battleAkce));eq(v.akce,expected);eq(v.first,!repeat);rows.push({kind:'battle_reward_race',f,t,exp,repeat,akce:v.akce,raw,expected,rejections:r.no});
}
// Real marketplace sale, two buyers competing, seller's mail, treasury tax conservation.
const {addItem}=await load('util'),{priceBounds}=await load('guard'),{saleNet,saleTax,listFee}=await load('sinks');
for(const f of ['sancak','ocak'])for(const plus of [1,5,8])for(const side of ['low','high']){
 const F=await fixture(f,0,false,p=>{p.akce=2e9;addItem(p,'w:sword:3',1,{p:plus})});
 const s=await F.get(),item=s.items.at(-1),bounds=priceBounds(item),price=side==='low'?bounds.min:bounds.max,fee=listFee(price),net=saleNet(price,f),tax=saleTax(price,f);
 const list=(await F.act('market.sell',{id:item.id,price},now,501)).result;eq(list.fee,fee);eq((await F.get()).akce,s.akce-fee);ok(!(await F.get()).items.some(x=>x.id===item.id));
 const buyers=[];for(let i=0;i<2;i++){const p=newPlayer({name:`Buyer ${i}`,faction:i?'ocak':'sancak',cls:'warrior'},now-10*D);p.tut.end='skip';p.lvl=65;p.akce=2e9;const {id}=await F.store.create('b'+i,p);buyers.push(id)}
 const buy=pid=>dispatch(F.store,pid,{type:'market.buy',id:list.id},{now:now+1000,rand:rng(800+pid),dev:false,bots:false});
 const result=await Promise.allSettled(buyers.map(buy));eq(result.filter(x=>x.status==='fulfilled').length,1);eq(result.filter(x=>x.status==='rejected').map(x=>x.reason.code),['no-listing']);eq(await F.store.get('market',list.id),null);
 let paid=0;for(let i=0;i<2;i++){const p=(await F.store.byId(buyers[i])).state;paid+=2e9-p.akce;if(result[i].status==='fulfilled'){eq(p.items.at(-1).b,item.b);eq(p.items.at(-1).p,item.p);eq(2e9-p.akce,price)}else eq(p.akce,2e9)}eq(paid,price);
 const mails=await F.store.query('mail',{k1:String(F.id),limit:20});const m=mails.find(x=>x.doc.listing===list.id);ok(m);eq(m.doc.give,[{t:'akce',n:net}]);const before=await F.get();const r=await race(F,'mail.claim',{id:m.id});eq(r.no.sort(),['no-mail','no-mail']);const after=await F.get();eq(after.akce-before.akce,net);eq(after.market.ids,[]);eq(await F.store.get('mail',m.id),null);
 const taxes=await F.store.query('tax',{k1:f,limit:20});eq(taxes.reduce((a,x)=>a+x.doc.n,0),fee+tax);eq((after.akce-s.akce)-paid+taxes.reduce((a,x)=>a+x.doc.n,0),0);rows.push({kind:'market_sale_race',f,plus,side,price,fee,tax,net});
}
const {CAL7,CAL28,monthDay,ONLINE,WELCOME_MAIL}=await load('meta'),{dayKey}=await load('content');
for(const f of ['sancak','ocak']){
 const F=await fixture(f,0,false);let a=await F.get(),r=await race(F,'mail.claim',{id:WELCOME_MAIL.id});verifyLoot(a,await F.get(),r.yes[0].loot);eq(r.no.sort(),['no-mail','no-mail']);rows.push({kind:'welcome_mail_race',f});
 for(const k of ['n7','m28']){a=await F.get();r=await race(F,'cal.claim',{k});eq(r.no.sort(),['claimed','claimed']);verifyLoot(a,await F.get(),r.yes[0].loot);rows.push({kind:'calendar_claim_race',f,k});}
 for(let i=0;i<ONLINE.steps.length;i++){const O=await fixture(f,0,false,p=>{p.online={day:dayKey(now),ms:ONLINE.steps[i].min*60000,at:now,got:Array.from({length:i},(_,j)=>j),v:ONLINE.v}});a=await O.get();r=await race(O,'online.claim',{i});eq(r.no.sort(),['claimed','claimed']);verifyLoot(a,await O.get(),r.yes[0].loot);eq((await O.get()).online.ms,0);rows.push({kind:'online_claim_race',f,i});}
}
console.log(JSON.stringify({status:'PASS',checks,scenarios:rows.length,rows,scope:'actual dispatch MemoryStore; parallel 3 requests; fixture-funded resources and seeded quest completion; 32 real stage replays; no live PostgreSQL or net economy balancing'},null,2));
