"""Varsayımsal 30 günlük model; gerçek aktiflik veya net ekonomi tahmini değil.
İlk 4 tam hafta, ayın tamamı. Başlangıç günü kilitli özellikler dönem bonusundan çıkar; gerçek eski başarımlar değişmez.
Her uygun bireysel ödül aynı dönemde alınmış varsayılır. NPC, savaş, harcama, nüfus bonusu dışarıda.
"""
import json, collections
from pathlib import Path
root=Path(__file__).resolve().parents[1]; data=json.loads((root/'kanit/DONEM_KAYNAK_VERISI.json').read_text())
# win, up, break, boss, arena, collect per active day. Levels / boss unlock dates are assumptions.
profiles={
 'yeni_orta': {'lv12':5,'boss':8,'active':lambda d:d%7!=6,'qty':[5,3,5,1,2,1]},
 'orta_duzenli': {'lv12':0,'boss':0,'active':lambda d:True,'qty':[6,3,5,1,2,1]},
 'rahat_oyuncu': {'lv12':0,'boss':0,'active':lambda d:d%7 in (0,1,3,5),'qty':[5,1,3,1,1,1]},
 'ors_yapmayan': {'lv12':0,'boss':0,'active':lambda d:True,'qty':[6,0,5,1,2,1]},
 'pvp_yapmayan': {'lv12':0,'boss':0,'active':lambda d:True,'qty':[6,3,5,1,0,1]},
 'dusuk_aktif': {'lv12':10,'boss':15,'active':lambda d:d%7 in (0,3,5),'qty':[3,1,2,1,1,1]},
}
keys=['win','up','break','boss','arena','collect']
def unlocked(start,p):return {'arena': start>=p['lv12'],'boss':start>=p['boss']}
def qualifies(policy,qs,claimed,p,start):
 ids={q['id'] for q in qs}; openids={x for x in ids if unlocked(start,p).get(x,True)}
 if policy=='V42':return ids<=claimed
 if not openids:return False
 flex=0 if policy=='A' or openids!=ids else (1 if policy=='B' else 2)
 return len(claimed & openids)>=max(1,len(openids)-flex)
def model(p,policy):
 days=[]; out=collections.Counter(); stats=collections.Counter()
 def reward(rs):
  for r in rs:out[r['t']+(':'+str(r['g']) if 'g' in r else '')]+=r['n']
 def period(kind,counts,start):
  qs=data[kind]; got={q['id'] for q in qs if counts[q['key']]>=q['need']}
  for q in qs:
   if q['id'] in got:reward([q['reward']])
  bonus=qualifies(policy,qs,got,p,start)
  if bonus: reward(data['bonuses'][kind]);stats[kind+'_bonus']+=1
  return got,bonus
 for d in range(30):
  counts=collections.Counter(dict(zip(keys,p['qty'] if p['active'](d) else [0]*6)))
  for k,ok in unlocked(d,p).items():
   if not ok:counts[k]=0
  got,bonus=period('daily',counts,d)
  full=len(got)==len(data['daily']) and bonus
  counts['dailyAll']=int(full);counts['dailyBonus']=int(bonus)
  stats['dailyAll_preserved']+=full;days.append(counts)
 for start in [0,7,14,21]:
  cs=sum(days[start:start+7],collections.Counter());oldfull=cs['dailyAll'];
  if policy!='V42':cs['dailyAll']=cs['dailyBonus']
  got,bonus=period('weekly',cs,start)
  stats['weeklyAll_preserved']+=int(bonus and len(got)==len(data['weekly']) and oldfull>=5)
 cs=sum(days,collections.Counter())
 if policy!='V42':cs['dailyAll']=cs['dailyBonus']
 period('monthly',cs,0)
 return {'rewards':dict(out),'counts':dict(stats)}
res={name:{v:model(p,v) for v in ['V42','A','B','C']} for name,p in profiles.items()}
print(json.dumps({'assumptions':'30 days, 4 full weeks; daily activity synthetic, all eligible rewards claimed; no net inflation prediction; A/B/C not implemented; weekly/monthly daily counter in alternatives uses dailyBonus; old full achievements maintained separately.','profiles':res},ensure_ascii=False,indent=2))
