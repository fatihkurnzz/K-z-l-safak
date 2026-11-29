// Referans model; oyun koduna dahil edilmez. D06/D07 A kullanıcı tarafından onaylandı. Opus gerçek durum/dispatch katmanına entegre eder.
// period başlangıcı: yeni dönem ilk tick, mevcut eski dönemler için tüm hedefler (geri dönük kolaylaştırma yok).
export function eligibility(ids, locks, legacy=false) {
  return ids.filter(id => legacy || !locks[id]);
}
export function ready(required, claimed, already=false) {
  return !already && required.length>0 && required.every(id=>claimed[id]===true);
}
export function dailyFull(ids, claimed, bonusClaimed, previouslyCounted=false) {
  return !previouslyCounted && bonusClaimed && ids.every(id=>claimed[id]===true);
}
export function weeklyFull(ids, claimed, bonusClaimed, strictDays, previouslyCounted=false) {
  return dailyFull(ids,claimed,bonusClaimed,previouslyCounted) && strictDays>=5;
}
