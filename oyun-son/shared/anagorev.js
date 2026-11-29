// Ana Görevler: oyunu öğreten ve ilerleten 64 adımlık görev ağacı (16 bölüm × 4; 7–16 hikâye bölümleri). Kural burada; arayüz js/ui-anagorev.js.
// Her düğüm: id, ch (bölüm sırası), ad, acik (neyi öğretir), need + v(p) (ilerleme: gerçek durumdan okunur), reward,
// pre (önkoşul düğümler), go (arayüzdeki ACT adı), pos (bölüm içindeki yeri: a üst, b/c orta, d alt). Alınanlar p.mq = { done: { id: 1 } }.
import { STAGES_PER_ZONE } from './zones.js';
import { blessDrops } from './nufus.js'; // nüfus Bereketi: görev ödülünün akçesi
import { fail, grantAll } from './util.js';
import { ACH_BY } from './meta.js';
import { UNLOCK } from './content.js';
import { chapterOpen, DESTAN_BY } from './destan.js';

const C = (p, k) => p.ach?.c?.[k] || 0;
const A = id => p => ACH_BY[id].v(p);
const arenaPlayed = p => (p.arena?.wins || 0) + (p.arena?.losses || 0) + (p.arena?.draws || 0);
const anvilTried = p => (p.stats?.upOk || 0) + (p.stats?.upFail || 0);
const clanJoined = p => p.clan ? 1 : C(p, 'clan');
const destanDone = id => p => p.destan?.done?.[id] ? 1 : 0;
const heroes = p => Object.values(p.heroes || {});
const spent = p => heroes(p).reduce((a, h) => a + Object.values(h.tree || {}).reduce((x, n) => x + n, 0), 0);
const maxSlots = p => Math.max(0, ...heroes(p).map(h => Object.keys(h.eq || {}).length));
const zoneDone = n => p => ((p.stages || {})[`${n}-${STAGES_PER_ZONE}`] > 0 ? 1 : 0);
const hasStage = id => p => ((p.stages || {})[id] > 0 ? 1 : 0);

export const MQ_CHAPTERS = [
  { id: 1, name: 'Çıraklık', desc: 'İlk adımlar' },
  { id: 2, name: 'Örs ve Maden', desc: 'Demir işlemek' },
  { id: 3, name: 'Diyar Yolu', desc: 'Seferin başı' },
  { id: 4, name: 'Çarşı ve Meydan', desc: 'Pazar, klan ve artı' },
  { id: 5, name: 'Şan ve Talih', desc: 'Divan, kuyu ve çark' },
  { id: 6, name: 'Usta Yolu', desc: 'Zirveye doğru' },
  // 19 Kas: hikâye bölümleri (VAHRAN: Tarihin Külleri) — Kül Geçidi'nden Sisli Çukur'a, Küllerin Tarikatı'na
  { id: 7, name: 'Külün İzi', desc: 'Gri cübbeli gölgeler' },
  { id: 8, name: 'Yashka’nın Kehaneti', desc: 'Süt beyazı göz' },
  { id: 9, name: 'Kızıl Bahar', desc: 'İki ordunun meydanı' },
  { id: 10, name: 'Taş Yemini', desc: 'Çatlayan barış' },
  { id: 11, name: 'Kralın Buyruğu', desc: 'Volgar ve Edran' },
  { id: 12, name: 'Sisli Çukur', desc: 'Kemik ve sis' },
  { id: 13, name: 'Ateşsiz Kazan', desc: 'Tarikatın kalbi' },
  { id: 14, name: 'Mareşalin Düşüşü', desc: 'Son hesaplaşma' },
  { id: 15, name: 'Külden Doğan', desc: 'Diyarın yeni yüzü' },
  { id: 16, name: 'Efsane', desc: 'Adın taşa kazınır' },
];

// Bölüm içi şekil: a (üst) → b (sol) ve c (sağ) → d (alt); sonraki bölümün a'sı bu bölümün d'sine bağlanır.
const N = (id, ch, pos, ad, acik, need, v, reward, go, pre = []) => ({ id, ch, pos, ad, acik, need, v, reward, go, pre });
export const MQ = [
  N('m01', 1, 'a', 'İlk Kan', 'Bir savaş kazan.', 1, p => p.stats?.wins || 0, [{ t: 'akce', n: 300 }], 'gate'),
  N('m02', 1, 'b', 'Donan', 'Çanta’dan bir eşya kuşan; eşya gücü artırır.', 1, p => Math.max(C(p, 'equip'), maxSlots(p) >= 3 ? 1 : 0), [{ t: 'energy', n: 20 }], 'party', ['m01']),
  N('m03', 1, 'c', 'Yetenek Puanı', 'Karakter ekranında bir yetenek ağacına puan harca.', 1, spent, [{ t: 'akce', n: 400 }], 'party', ['m01']),
  N('m04', 1, 'd', 'İlk Kapı', 'Vahran Ovası’nın 5. aşamasındaki kapı kaptanını yen.', 1, hasStage('1-5'), [{ t: 'yakut', n: 10 }], 'gate', ['m01']),

  N('m05', 2, 'a', 'Örs’ün Sesi', 'Örs’te bir geliştirme denemesi yap; başarı gerekmez.', 1, anvilTried, [{ t: 'stone', g: 0, n: 2 }], 'anvil', ['m04']),
  N('m06', 2, 'b', 'Hurda Ayıkla', 'Örs’te 5 eşya parçala ya da sat; toz ve akçe kazan.', 5, A('break'), [{ t: 'akce', n: 500 }], 'anvil', ['m04']),
  N('m07', 2, 'c', 'Cevher Topla', 'Maden’de biriken cevheri topla.', 1, p => C(p, 'ore') > 0 ? 1 : 0, [{ t: 'energy', n: 25 }], 'mine', ['m04']),
  N('m08', 2, 'd', 'Derin Damar', 'Maden’i 2. seviyeye çıkar; kazanç artar.', 2, p => p.mine?.lvl || 0, [{ t: 'yakut', n: 10 }], 'mine', ['m04']),

  N('m09', 3, 'a', 'Yol Görmüş', 'Seviyeni 10’a çıkar.', 10, p => p.lvl, [{ t: 'akce', n: 800 }], 'gate', ['m04', 'm05']),
  N('m10', 3, 'b', 'Sözünü Tut', 'Günlük görevlerden birinin ödülünü al.', 1, p => Math.max(C(p, 'qclaim'), C(p, 'dailyAll'), Object.keys(p.daily?.qdone || {}).length ? 1 : 0), [{ t: 'energy', n: 30 }], 'quests', ['m09']),
  N('m11', 3, 'c', 'Baş Avı', 'Bir Boss yen; kapı kaptanları ve Boss’lar günde bir kez ödül verir.', 1, A('bosskill'), [{ t: 'stone', g: 0, n: 3 }], 'gate', ['m01']),
  N('m12', 3, 'd', 'Vahran Fatihi', 'Vahran Ovası’nı bitir: 25. aşamanın Boss’unu yen.', 1, zoneDone(1), [{ t: 'yakut', n: 20 }], 'gate', ['m09']),

  N('m13', 4, 'a', 'Meydana Çık', 'Meydan’da bir dövüş yap (12. seviyede açılır).', 1, arenaPlayed, [{ t: 'san', n: 60 }], 'meydan', ['m09']),
  N('m14', 4, 'b', 'Pazar Gezen', 'Pazar’dan bir eşya satın al.', 1, A('bought'), [{ t: 'akce', n: 1500 }], 'market', ['m12']),
  N('m15', 4, 'c', 'Oba Ateşi', 'Bir klana katıl ya da klan kur (20. seviyede açılır).', 1, clanJoined, [{ t: 'akce', n: 2000 }], 'clan', ['m12', 'm13']),
  N('m16', 4, 'd', 'Artının Peşinde', 'Bir eşyayı +5 yap; bileği taşı ve emek ister.', 5, A('plus'), [{ t: 'stone', g: 1, n: 1 }], 'anvil', ['m12']),

  N('m17', 5, 'a', 'Meydan Eri', 'Meydan’da toplam 3 dövüş tamamla; zafer şart değil.', 3, arenaPlayed, [{ t: 'san', n: 100 }], 'meydan', ['m13']),
  N('m18', 5, 'b', 'Şan Divanı', 'Şan Divanı’nda bir seviye al (25. seviyede açılır).', 1, A('hall'), [{ t: 'yakut', n: 20 }], 'hall', ['m13']),
  N('m19', 5, 'c', 'Avcı Seferi', 'Avcı Seferi’nde 5 dalga temizle (25. seviye, Kapı → Zindanlar).', 5, A('well'), [{ t: 'stone', g: 1, n: 2 }], 'dungeons', ['m12']),
  N('m20', 5, 'd', 'Kader Çeviren', 'Kader Çarkı’nı bir kez çevir.', 1, A('wheel'), [{ t: 'energy', n: 40 }], 'wheel', ['m12']),

  N('m21', 6, 'a', 'Uzmanlık Yolu', 'Uzmanlık yolunu seç (10. seviyede açılır).', 1, p => heroes(p).some(h => h.path) ? 1 : 0, [{ t: 'yakut', n: 30 }], 'partyPath', ['m09']),
  N('m22', 6, 'b', 'Mühür Kıran', 'Mühürlü Oda’yı bir kez kazan (Kapı → Zindanlar).', 1, A('seal'), [{ t: 'stone', g: 2, n: 1 }], 'dungeons', ['m12']),
  N('m23', 6, 'c', 'Sözünün Eri', 'Bir gün bütün günlük görevleri bitir ve sandığı aç.', 1, A('dailyall'), [{ t: 'yakut', n: 30 }], 'quests', ['m12']),
  N('m24', 6, 'd', 'Kül Geçidi', 'Kül Geçidi’ni bitir: 2. bölgenin son Boss’unu yen.', 1, zoneDone(2), [{ t: 'yakut', n: 60 }, { t: 'stone', g: 2, n: 2 }], 'gate', ['m28']),
];
// 19 Kas: hikâye görevleri (7–16. bölüm). İlerleme gerçek durumdan okunur; ödüller Bağlı (nt) gelir.
const lvl = p => p.lvl || 0;
MQ.push(
  N('m25', 7, 'a', 'Küldeki Ayak İzleri', 'Thrak/Bran sınır karakolunda gri cübbeli gölgeler görmüş. Kül Geçidi’nin 5. aşamasına ulaş.', 1, hasStage('2-5'), [{ t: 'akce', n: 3000 }], 'gate', ['m12', 'm13', 'm15']),
  N('m26', 7, 'b', 'Sessiz Kılıçlar', 'Gölgelerin peşindeki yaratıkları sustur: toplam 100 düşman devir.', 100, A('kills'), [{ t: 'energy', n: 40 }], 'gate', ['m25']),
  N('m27', 7, 'c', 'Demiri Bile', 'Gölgelere karşı silahın keskin olsun: bir eşyayı +6 yap.', 6, A('plus'), [{ t: 'stone', g: 1, n: 2 }], 'anvil', ['m25']),
  N('m28', 7, 'd', 'Cübbenin Sahibi', 'Kül Geçidi’nin 15. aşamasını geç; cübbelilerin izini sür.', 1, hasStage('2-15'), [{ t: 'yakut', n: 25 }], 'gate', ['m25', 'm26', 'm17']),

  N('m29', 8, 'a', 'Şamanın Çağrısı', 'Yashka seni bekliyor: seviyeni 25’e çıkar.', 25, lvl, [{ t: 'akce', n: 4000 }], 'gate', ['m25']),
  N('m30', 8, 'b', 'Kemik Fal', 'Yashka’nın falı için 3 farklı Boss türü yen.', 3, A('bosskind'), [{ t: 'stone', g: 1, n: 2 }], 'gate', ['m25']),
  N('m31', 8, 'c', 'Derinden Gelen Ses', 'Avcı Seferi’nde 10 dalga temizle; ses aşağıdan geliyor.', 10, A('well'), [{ t: 'energy', n: 50 }], 'dungeons', ['m25']),
  N('m32', 8, 'd', 'Kehanetin Kapısı', 'Destan IV — Sözün Bedeli bölümünü tamamla.', 1, destanDone(4), [{ t: 'yakut', n: 40 }], 'destan', ['m24']),

  N('m33', 9, 'a', 'Kızıl Bahar’a Adım', 'İki ordunun çarpıştığı meydana gir: Kızıl Bahar Meydanı’nın 1. aşamasını geç.', 1, hasStage('3-1'), [{ t: 'akce', n: 6000 }], 'gate', ['m24']),
  N('m34', 9, 'b', 'Meydanın Tozu', 'Meydan’da 10 zafer kazan; ordunun gözü sende.', 10, A('awins'), [{ t: 'san', n: 200 }], 'meydan', ['m33']),
  N('m35', 9, 'c', 'Kırık Mızraklar', 'Toplam 20 eşya parçala ya da sat.', 20, A('break'), [{ t: 'akce', n: 5000 }], 'anvil', ['m33']),
  N('m36', 9, 'd', 'Bahar Komutanı', 'Kızıl Bahar Meydanı’nın 10. aşamasını geç.', 1, hasStage('3-10'), [{ t: 'yakut', n: 40 }], 'gate', ['m33']),

  N('m37', 10, 'a', 'Çatlak Dikilitaş', 'Taş Yemini çatlıyor: seviyeni 40’a çıkar.', 40, lvl, [{ t: 'akce', n: 8000 }], 'gate', ['m24']),
  N('m38', 10, 'b', 'Yemin Pazarı’nda Fısıltı', 'Pazar’da 5 eşya sat; tüccarlar söylentileri satar.', 5, A('sold'), [{ t: 'energy', n: 50 }], 'market', ['m36']),
  N('m39', 10, 'c', 'Mühürlerin Ardı', 'Mühürlü Oda’yı 3 kez kazan.', 3, A('seal'), [{ t: 'stone', g: 2, n: 1 }], 'dungeons', ['m36']),
  N('m40', 10, 'd', 'Barışın Bekçisi', 'Kızıl Bahar Meydanı’nın 20. aşamasını geç.', 1, hasStage('3-20'), [{ t: 'yakut', n: 50 }], 'gate', ['m36']),

  N('m41', 11, 'a', 'Taht Salonu', 'Kral seni huzuruna çağırıyor: Kızıl Bahar Meydanı’nı bitir.', 1, zoneDone(3), [{ t: 'yakut', n: 60 }], 'gate', ['m40']),
  N('m42', 11, 'b', 'Kralın Kılıcı', 'Krala layık ol: bir eşyayı +7 yap.', 7, A('plus'), [{ t: 'stone', g: 2, n: 1 }], 'anvil', ['m41']),
  N('m43', 11, 'c', 'Kızıl Bahar’ın Ardından', 'Destan VI — Kızıl Bahar bölümünü tamamla.', 1, destanDone(6), [{ t: 'akce', n: 10000 }], 'destan', ['m41']),
  N('m44', 11, 'd', 'Buyruk', 'Seviyeni 50’ye çıkar; buyruk seni Sisli Çukur’a yollar.', 50, lvl, [{ t: 'yakut', n: 60 }], 'gate', ['m41']),

  N('m45', 12, 'a', 'Sisin Eşiği', 'Sisli Çukur’un 1. aşamasını geç.', 1, hasStage('4-1'), [{ t: 'akce', n: 12000 }], 'gate', ['m41']),
  N('m46', 12, 'b', 'Kemik Yığını', 'Toplam 250 düşman devir; çukur dolu.', 250, A('kills'), [{ t: 'energy', n: 60 }], 'gate', ['m45']),
  N('m47', 12, 'c', 'Yerin Dibi', 'Kor katlarında 25. kata in.', 25, A('depth'), [{ t: 'stone', g: 2, n: 2 }], 'dungeons', ['m45']),
  N('m48', 12, 'd', 'Ateşsiz Kazanın Kokusu', 'Sisli Çukur’un 8. aşamasını geç.', 1, hasStage('4-8'), [{ t: 'yakut', n: 70 }], 'gate', ['m45', 'm46']),

  N('m49', 13, 'a', 'Tarikatın Kapısı', 'Seviyeni 58’e çıkar; tarikat güçlüye kapı açar.', 58, lvl, [{ t: 'akce', n: 15000 }], 'gate', ['m41']),
  N('m50', 13, 'b', 'Gri Cübbeler', 'Sisli Çukur’un 14. aşamasını geç.', 1, hasStage('4-14'), [{ t: 'yakut', n: 70 }], 'gate', ['m48']),
  N('m51', 13, 'c', 'Nadide Sandık', 'Bir Eşsiz eşyaya sahip ol.', 1, A('uniq'), [{ t: 'stone', g: 2, n: 2 }], 'gate', ['m48']),
  N('m52', 13, 'd', 'Kazanın Bekçisi', 'Sisli Çukur’un 20. aşamasını geç.', 1, hasStage('4-20'), [{ t: 'yakut', n: 80 }], 'gate', ['m50']),

  N('m53', 14, 'a', 'Mareşalin Gölgesi', 'Seviyeni 62’ye çıkar.', 62, lvl, [{ t: 'akce', n: 20000 }], 'gate', ['m52']),
  N('m54', 14, 'b', 'Usta Demirci', 'Bir eşyayı +8 yap.', 8, A('plus'), [{ t: 'stone', g: 2, n: 3 }], 'anvil', ['m52']),
  N('m55', 14, 'c', 'Meydan Ustası', 'Meydan’da 50 zafer kazan.', 50, A('awins'), [{ t: 'san', n: 400 }], 'meydan', ['m52']),
  N('m56', 14, 'd', 'Adsız', 'Sisli Çukur’u bitir: 25. aşamadaki Adsız karşılaşmasını kazan.', 1, zoneDone(4), [{ t: 'yakut', n: 120 }], 'gate', ['m52', 'm05', 'm13', 'm15', 'm17', 'm26', 'm46']),

  N('m57', 15, 'a', 'Külden Doğan', 'Azami seviyeye (65) ulaş.', 65, lvl, [{ t: 'yakut', n: 100 }], 'gate', ['m52']),
  N('m58', 15, 'b', 'Mühür Efendisi', 'Mühürlü Oda’yı 10 kez kazan.', 10, A('seal'), [{ t: 'stone', g: 2, n: 3 }], 'dungeons', ['m56']),
  N('m59', 15, 'c', 'Bilge Gezgin', 'Ansiklopedide 25 kayıt aç.', 25, A('codex'), [{ t: 'akce', n: 30000 }], 'gate', ['m56']),
  N('m60', 15, 'd', 'Diyar Fatihi', 'Normal bölge aşamalarından toplam 150 yıldız kazan.', 150, A('stars'), [{ t: 'yakut', n: 120 }], 'gate', ['m56']),

  N('m61', 16, 'a', 'Beş Yüz Kesen', 'Toplam 500 düşman devir.', 500, A('kills'), [{ t: 'energy', n: 100 }], 'gate', ['m56']),
  N('m62', 16, 'b', 'Hazine Bekçisi', 'Aynı anda 5 farklı Eşsiz eşyaya sahip ol.', 5, A('uniq'), [{ t: 'stone', g: 2, n: 4 }], 'gate', ['m56']),
  N('m63', 16, 'c', 'Derin Yürüyen', 'Kor katlarında 50. kata in.', 50, A('depth'), [{ t: 'yakut', n: 100 }], 'dungeons', ['m56']),
  N('m64', 16, 'd', 'Taşa Kazınan Ad', 'Bir eşyayı +10 yap; adın Taş Yemini’ne kazınsın.', 10, A('plus'), [{ t: 'yakut', n: 200 }, { t: 'stone', g: 2, n: 5 }], 'anvil', ['m56']),
);
const MQ_GROUPS = {"m01": "sefer", "m02": "rehber", "m03": "rehber", "m04": "sefer", "m05": "sefer", "m06": "istege_bagli", "m07": "istege_bagli", "m08": "istege_bagli", "m09": "sefer", "m10": "istege_bagli", "m11": "rehber", "m12": "sefer", "m13": "sefer", "m14": "istege_bagli", "m15": "sefer", "m16": "istege_bagli", "m17": "sefer", "m18": "istege_bagli", "m19": "istege_bagli", "m20": "istege_bagli", "m21": "rehber", "m22": "istege_bagli", "m23": "istege_bagli", "m24": "sefer", "m25": "sefer", "m26": "sefer", "m27": "istege_bagli", "m28": "sefer", "m29": "rehber", "m30": "istege_bagli", "m31": "istege_bagli", "m32": "destan_baglantisi", "m33": "sefer", "m34": "istege_bagli", "m35": "istege_bagli", "m36": "sefer", "m37": "rehber", "m38": "istege_bagli", "m39": "istege_bagli", "m40": "sefer", "m41": "sefer", "m42": "istege_bagli", "m43": "destan_baglantisi", "m44": "rehber", "m45": "sefer", "m46": "sefer", "m47": "istege_bagli", "m48": "sefer", "m49": "rehber", "m50": "sefer", "m51": "istege_bagli", "m52": "sefer", "m53": "rehber", "m54": "istege_bagli", "m55": "istege_bagli", "m56": "sefer", "m57": "rehber", "m58": "istege_bagli", "m59": "istege_bagli", "m60": "istege_bagli", "m61": "istege_bagli", "m62": "istege_bagli", "m63": "istege_bagli", "m64": "istege_bagli"};
for (const n of MQ) n.group = MQ_GROUPS[n.id];
export const MQ_BY = Object.fromEntries(MQ.map(n => [n.id, n]));

export const mqDone = p => (p.mq && p.mq.done) || {};
export const mqProg = (p, n) => Math.min(n.need, Math.max(0, Math.floor(+n.v(p) || 0)));
export const mqState = (p, n) => {
  const d = mqDone(p);
  if (d[n.id]) return 'done';
  if (!n.pre.every(x => d[x])) return 'locked';
  return mqProg(p, n) >= n.need ? 'ready' : 'open';
};
export const mqReady = p => MQ.filter(n => mqState(p, n) === 'ready').length;
// Sıradaki görev: önce alınabilir olan, yoksa açık olan ilk düğüm (sırayla)
export const mqRequired = n => n.group === 'sefer';
const MQ_FEATURE = { anvil: 'anvil', mine: 'mine', market: 'market', wheel: 'wheel', hall: 'hall', meydan: 'arena', clan: 'clan', partyPath: 'usta' };
export const mqMinLevel = n => UNLOCK[MQ_FEATURE[n.go]] || ({ m19: UNLOCK.well, m31: UNLOCK.well, m22: UNLOCK.seal, m39: UNLOCK.seal, m58: UNLOCK.seal, m47: UNLOCK.depth, m63: UNLOCK.depth, m32: DESTAN_BY[4].lvl, m43: DESTAN_BY[6].lvl }[n.id]) || 1;
export const mqCanGo = (p,n) => p.lvl >= mqMinLevel(n) && (n.go !== 'destan' || chapterOpen({...p,destan:{...p.destan}},n.id === 'm32' ? 4 : 6));
export const mqNextMain = p => {
  const main = MQ.filter(mqRequired), ready = n => mqState(p,n)==='ready', open = n => mqState(p,n)==='open';
  return main.find(ready) || main.find(n=>open(n)&&mqCanGo(p,n)) || main.find(open) || null;
};
export const mqNext = p => mqNextMain(p) || MQ.find(n=>mqState(p,n)==='ready') || MQ.find(n=>mqState(p,n)==='open'&&mqCanGo(p,n)) || MQ.find(n=>mqState(p,n)==='open') || null;

export const MQ_WORLD = {
  async 'mq.claim'(ctx, p, { id }) {
    const n = (typeof id === 'string' && Object.hasOwn(MQ_BY, id)) ? MQ_BY[id] : fail('bad-quest', 'Böyle bir görev yok.');
    const st = mqState(p, n);
    if (st === 'done') fail('claimed', 'Bu ödül alındı.');
    if (st === 'locked') fail('locked', 'Önce önceki görevleri bitir.');
    if (st !== 'ready') fail('not-done', 'Görev henüz tamamlanmadı.');
    if (!p.mq) p.mq = { done: {} };
    if (!p.mq.done) p.mq.done = {};
    p.mq.done[n.id] = 1;
    return { loot: grantAll(p, blessDrops(p, n.reward), { nt: 1 }) };
  },
};
