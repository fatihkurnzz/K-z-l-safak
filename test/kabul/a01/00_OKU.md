# V51 A01 — kontrollü V49 entegrasyon adayı

Taban: kullanıcının K-z-l-safak-main (1).zip dosyası, 467 dosya. V49 KABUL_KAYNAK alt kümesi 309 dosya; 250 aynı, 56 farklı, 3 yeni. Ayrı çalışma kopyasında 59 dosya V49 kabul kaynağı ile eşlendi; tam kaynak 470 dosya. Diğer 161 dosya korunmuştur. V50 görsel üretim referansları, araştırma adayları ve müzik prototipleri çalışma zamanına eklenmedi. Bu nihai kabul veya yayın değildir; tam Fable deposu ile birleştirme öncesinde 59 dosya diff incelemesi ve hash doğrulaması gereklidir. KAYNAK dizini yalnız değişen dosyaları içerir. Orijinal ZIP değişmedi.

## Yerel kanıt
- 8 kabul testi 575283 assertion, çıkış 0 (Hisar FIXED=1). Hisar varsayılan eski davranış testi beklenen 750 yerine 0 aldığı için exit 1; düzeltilmiş davranış testi 960 kontrolle geçti. İki kayıt da saklandı.
- P35 görev 274/274, NPC ve saf dönem modeli 40/40. Dönem modelinin testi tek başına canlı dispatch kabulü değildir.
- V11 tarihsel regresyon: 2827 + 2736 + 6608 = 12171 assertion. İlk test kullanıcının eski tabanıyla 45 hamle beraberlik davranışı farkı nedeniyle başarısız; tarihsel candidate_v11 kaynağından V11 yamasını ters uygulayarak doğru V10 karşılaştırma tabanı oluşturuldu ve test geçti. İlk hata da saklandı. Tarihsel uyum, kullanıcının eski kayıtlarının tam kabulü değildir.
- PvP pilot N=1 OFF=83000: 1568 gerçek mod koşusu, 896 eşit otomatik politika koşusu, 37261 assertion. 224 hücre, 149 hücre sert hedef dışında, 154 tercih aralığı dışında, %17.63 beraberlik. Tek bağımsız tohum; karar/denge kabulü DEĞİL.
- 227 kaynak modülü üzerinde göreli import kontrolü, değişen JS dosyalarında Node sözdizimi kontrolü (kesin sayı static.json). Eksik import ve sözdizimi hatası yok.

## Uygulama
Temiz kopyada git apply --check V51_A01_V49_ENTEGRASYON.patch; sonra git apply. Kaynak farklıysa körlemesine üzerine yazma; KANIT/merge.json önce/sonra SHA256 değerleri ile karşılaştır. Test: node --experimental-default-type=module TESTLER/KORANT_V22_ORS_TEST.mjs /oyun/koku (Hisar için FIXED=1). P35: node --experimental-default-type=module P35_TEST/test/kabul.mjs /eski/kok /yeni/kok. PvP pilot: N=1 OFF=83000 node --experimental-default-type=module TESTLER/KORANT_V11_PVP_DISPATCH.mjs /oyun/koku. Tarihsel V11 testi için özgün V49 geçmiş paketindeki candidate_v11 ve ters yama gerekir; tam eski kaynak bu ZIP'e eklenmedi.

## Açık işler
GPT: R28 eşit bütçe, 12–65, 200 bağımsız tohum, iki politika, taraf/ırk değişimi; PvE/Avcı, Anıt/Sancak/Hisar/Kristal sayısal denge, XP gün hedefleri ve uzun vadeli ekonomi. Yeni Vahran revizyonu ve ses üretimi bu pakette yok. Gemini: V50 108 ekran referansı/28 UI parçası ve gerçek eksik varlıklar; ana sahneleri koru, çalışır UI yerleşimlerini Opus'a teslim et. Opus: tam depo ile hash/diff, görsel çalışma zamanı, gerçek sunucu ve Android tarayıcı regresyonları, F-013. Fable: nihai bağımsız kabul ve düzeltme. 3D askıda, yayın ve gerçek ödeme yok.
