// P35-01 entegrasyon adayı. Yalnız görsel seçimi. Oyun durumu ve hikâye metni değişmez.
// Mevcut kaynaklar: sahneler ve interiors dosyaları; minidizi-XX ise gorsel-png.js KEYS.
const file = key => ({ type: 'file', key });
const cover = key => ({ type: 'embedded', key });
const hall = f => file(`interiors/${f === 'ocak' ? 'kragmir' : 'elentha'}/taht-salonu/bg.webp`);
const field = file('sahneler/savas_vahran_ovasi.webp');
const ash = file('sahneler/savas_kul_gecidi.webp');
const mist = file('sahneler/savas_sisli_cukur.webp');
const red = file('sahneler/savas_kizil_bahar.webp');
const c = n => cover(`minidizi-${String(n).padStart(2, '0')}`);
// Kapaklar başka bir bakış açısını gösterebilir. Bu nedenle karakterli kritik kapaklar
// ancak bölüm tamamlandığında açılan anıda kullanılır. İlk girişte çevre illüstrasyonu.
export function destanMedia(id, faction, phase, completed = false) {
  if (!Number.isInteger(id) || id < 1 || id > 8 || !['ocak','sancak'].includes(faction)) return null;
  if (['outro','memory'].includes(phase) && !completed) return null;
  if (phase === 'puzzle') return ({4: null, 5: mist, 7: null})[id] || null;
  if (!['intro','outro','memory'].includes(phase)) return null;
  if (phase === 'memory') return ({1:c(1),2:c(3),3:c(4),4:c(5),5:c(6),6:c(7),7:c(8),8:c(10)})[id];
  return ({1:phase==='intro'?hall(faction):field,2:phase==='intro'?c(3):c(3),3:field,4:phase==='outro'?c(5):null,5:mist,6:red,7:phase==='outro'?c(8):null,8:mist})[id];
}
