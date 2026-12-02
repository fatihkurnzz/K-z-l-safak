# Korant Online V51 · Bağımsız teknik danışmanlık raporu

Tarih: 2 Aralık 2026 · Hazırlayan: Claude (Opus, bağımsız uzman rolü) · Okur: Fable (uygulayıcı), Astra (plan sahibi), Dot (geçmiş/eksik denetimi), Fatih (karar sahibi)

## 0. Dayanak ve sınırlar

- Dayanak yalnız iki belgedir: `ASTRA_FABLE_OZGUN_KAPANIS_MESAJLARI_1.md` (Fable'ın 2 Aralık kapanış kayıtları) ve `Korant_Astra_Nihai_Plan_2.md`. Ek olarak bu deponun oturum hafızasındaki proje geçmişi (Yapıt yayın kuralları, telefon ölçüsü 880×406 / dpr 2,66, önceki denetim bulguları) bağlam olarak kullanıldı.
- **Kaynak kod incelenmedi, oyun çalıştırılmadı, simülasyon koşulmadı.** Aşağıdaki her teknik tespit bir *risk hipotezidir*; Fable kaynakta doğrulamadan "hata" olarak kaydetmemelidir.
- Fable'ın bildirdiği sonuçlar (geçen testler, ihlal sayıları) kendi beyanlarıdır; bu rapor onları bağımsız olarak doğrulamaz.
- Rapor yeni oyun sistemi tasarlamaz, kod yazmaz, Fable'ın görev listesini tekrar etmez. Önerdiği her şey ya **ölçüm/doğrulama yöntemi** ya da **önleme kuralı**dır. Ürün kararı gerektiren noktalar §11'de ayrıca listelendi.
- Sayısal örneklerdeki istatistik hesapları bu rapora aittir (binom/normal yaklaşımı); oyun verisi içermez.

---

## 1. Yönetici özeti: öncelikli 12 bulgu

| # | Öncelik | Bulgu | Önerilen önlem (kısa) | Bölüm |
|---|---|---|---|---|
| 1 | P0 | Yapıt ortamında `confirm()` her zaman `false`, `prompt()` `null` döner, `alert()` görünmez. Oyunda onay için bunlar kullanılıyorsa "toplu sat", "sil", "parçala" gibi işlemler **sessizce iptal olur**. | Kaynakta bu üç çağrıyı tara; Yapıt derlemesinde sayısı 0 olmalı. | §8 |
| 2 | P0 | Yeni Yapıt = yeni köken (origin). Oyuncunun eski Yapıttaki yerel kaydı yeni bağlantıya **taşınmaz**; ayrıca dosya indirme (dışa aktarma) Yapıtta çalışmaz. Kayıt kaybının kurtarma yolu yok. | Yayın notunda açıkça yaz; kalıcı kayıt yolu için ürün kararı al (§11). | §8 |
| 3 | P0 | Kabul ölçümleri farklı commit'lerden birleştiriliyor (R28: 31d04f8 + 3367b9e + Sv 53 için ayrı commit; R29: 3367b9e, dondurulan 3a070cd değil). | Her sonuç satırına kaynak commit + paket karması + motor sürümü + Node sürümü + tohum yaz; uyuşmayan satırları toplayan betik hata versin. | §3, §5 |
| 4 | P1 | N=200 ile tek hücrenin 95 % güven aralığı ±6–7 puan. 46,7'nin 47 sınırını "ihlal etmesi" istatistiksel olarak ölçülemez; sınıra yakın hücreler tohuma göre geçer/kalır. Bu, sonuç beğenilmeyince yeni tohumla yeniden koşmayı (tohum avcılığı) teşvik eder. | Protokolü koşudan **önce** yazılı sabitle; sınıra yakın hücreler için önceden tanımlı ikinci aşama (büyük N, yeni tohum, aralık kuralı). Kural değişikliği kullanıcı onayıyla. | §3 |
| 5 | P1 | R29 Sv 60–65 ihlalleri gerçek denge sorunu mu, bot karar politikasının ürünü mü bilinmiyor. | Aynı hücreleri 2–3 farklı bot politikasıyla koş; ihlal politikaya göre değişiyorsa kök neden politikadır. Etkileşim ayrıştırması için lojistik regresyon. | §3, §5 |
| 6 | P1 | Node (V8) ile iOS Safari (JavaScriptCore) `Math.exp/pow/sin` gibi işlevlerde son bitte farklı sonuç verebilir (standart buna izin verir). Yapıtta yerel kip savaşı istemcide hesaplar; denge Node'da ölçülür. | Sabit tohumlu altın savaş setinin sonuç karmasını Chromium, WebKit ve Node'da karşılaştır. | §5 |
| 7 | P1 | Yayın dosya bütçesi 445/511. 53 ekran × 2 halk için ekran başına bir yeni görsel bile ~106 dosya ekler; sınır aşılır. | Görsel siparişinden **önce** atlas/paket planı ve dosya bütçesi tablosu. | §6, §8 |
| 8 | P1 | Görsel değişiklikler mekaniği bozabilir (katman tıklamayı örter, düğme taşar), mekanik değişiklikler görseli bozabilir. Testlerde `el.click()` kullanmak örtme hatasını gizler. | Mekanik "altın çıktı" karması + gerçek koordinat dokunuşu + `elementFromPoint` örtme testi + görsel fark testi, her birleştirmede. | §10 |
| 9 | P1 | Kod çözülmüş görsel belleği (genişlik × yükseklik × 4 bayt) iOS'ta sekmenin kapanmasına yol açabilir; 2340×1080 bir arka plan ≈ 10 MB RAM. | Ekran başına çözülmüş bellek bütçesi; ekrandan çıkınca Blob URL'leri bırak; ölçümü önce/sonra yap. | §7 |
| 10 | P2 | Köz toplamı ±5 % iddiası: nokta tahmini ortada ama aralık ölçülmedi. | Eşdeğerlik testi (TOST) + bootstrap aralığı; gereken koşu sayısını varyanstan hesapla. | §4 |
| 11 | P2 | Yayımlanan Yapıt canlıda hiç açılmadı; `.m4a→.mp4`, `.bin→.wasm` uyarlaması iOS'ta sınanmadı. | Yayından sonra dosya karmalarını Yapıttan geri oku; telefonda 10 maddelik canlı kontrol (§8.4). | §8 |
| 12 | P2 | Yapıt yeniden yayımlanınca açık oyunculara "sessiz anda" güncelleme gider; savaş ortasında durum kaybı olabilir. | Güncelleme öncesi kayıt; Yapıt'ın sıcak güncelleme kancası (`window.claude?.hot`) değerlendirilsin. | §8 |

---

## 2. Astra'nın planındaki teknik ve mimari riskler

Plan, teknik kapanış ile görsel dönüşümü aynı sürüme bağlamayı ve kanıtı aynı commit'te toplamayı doğru biçimde şart koşuyor. Aşağıdakiler planın açık bıraktığı ya da sırasından doğan riskler.

### 2.1 Ölçüm tabanı kayıyor
Plan görsel pilotu (Çanta/Örs) teknik kapanışla paralel yürütüyor. Görsel varlıklar eklendikçe performans, dosya sayısı ve bellek değişir; R28/R29 dışındaki ölçümler (yükleme süreleri, regresyon süreleri) eski tabanla karşılaştırılamaz hâle gelir.
**Önlem:** İki ayrı çizgi tanımla: `teknik-taban` (3a070cd + yalnız teknik düzeltmeler) ve `gorsel-aday` (teknik tabanın üstüne yalnız görsel). Her görsel birleştirmesi teknik tabana karşı ölçülür. Ölçüm sonuçları hangi çizgiye ait olduğunu yazar.

### 2.2 Görsel hedefler ürün kararı taşıyabilir
P35 referans levhaları ekran tasarımı olarak üretildi; proje geçmişindeki ilk P35 denetimi referanslarda oyunda karşılığı olmayan veri ve özellikler bulmuştu. Sadakat puanı %90–95 hedefi, bu farkları "görsel eksik" gibi göstererek onaysız özellik eklemeye itebilir (plan Kader Çarkı ve Halvor örneklerinde bunu zaten yakalıyor).
**Önlem:** Her hedef satırında `degisiklik_turu` alanı zorunlu olsun: `gorsel` / `bilgi_duzeni` / `ozellik`. `ozellik` işaretli satır kullanıcı onayı olmadan uygulanmaz ve sadakat puanına girmez.

### 2.3 Ölçüler tarayıcıda doğrulanmadı
Planın 880×406 kabuk hesabı (iç alan 780×248, 667'de ≈588×217, 44×44 ızgara) kendi beyanıyla Chromium olmadan yapıldı. dpr 2,66 kesirli bir ölçektir; CSS piksel → cihaz pikseli yuvarlaması 1 piksellik kaymalara ve atlas kenar sızmalarına yol açar (§6.3).
**Önlem:** Seri üretim siparişinden önce tek bir gerçek ölçüm: Playwright Chromium + WebKit, 880×406 dpr 2,66 ve 667×375 dpr 2; düğme kutuları, taşma ve en küçük dokunma hedefi JSON olarak kaydedilsin.

### 2.4 Dal birleştirme ve üretilmiş dosyalar
`f4/t_son` farkının 100 dosyasına paketlenmiş çıktı ve ikili görseller dahil. Paketlenmiş JS/CSS ve ikili dosyalar git birleştirmesinde anlamlı biçimde çözülemez; yanlış sürüm sessizce kalabilir.
**Önlem:** Birleştirmede üretilmiş dosyaları hiç birleştirme; kaynağı birleştir, paketi yeniden üret, "paket tazeliği" denetimini koş. Plan dalı dört işlevsel parçaya bölmeyi öneriyor; her parça ayrı commit ve ayrı ölçüm olsun ki biri geri alınabilsin.

### 2.5 Tek doğruluk kaynağı yok
`03_GOREV_TAKIP.json` Yapıt satırında `00_KALDIGIM_YER.md` ile çelişiyor. El ile tutulan birden çok durum dosyası kapanışta yine çelişir.
**Önlem:** Durum tablosu kanıt dosyalarından betikle üretilsin (kanıt dosyası yoksa durum "Kanıtsız" olur). Plan "32 madde ve kanıt yolları son kontrolde karşılaştırılmalı" diyor; bunu elle değil betikle yapmak hatayı önler.

### 2.6 Geri alma yolu
108 hedeflik dönüşümde bir ekran ailesi telefonda bozulursa tüm sürümü geri almak gerekir.
**Önlem:** Görsel aileleri mevcut ayar bayrakları desenine uygun şekilde aile başına kapatılabilir tut (eski kabuğa dönüş). Bu yeni sistem değil; projede `dd_*` bayraklarıyla zaten kullanılan geri dönüş yöntemi.

---

## 3. Savaş dengesi kabul yöntemleri

### 3.1 N=200'ün çözünürlüğü
Bir hücrede kazanma oranı p, N maç:

| Gerçek oran | Standart hata (N=200) | 95 % aralık yarı genişliği | N=2000'de yarı genişlik |
|---|---|---|---|
| %50 | 3,5 puan | ±6,9 | ±2,2 |
| %75 | 3,1 puan | ±6,0 | ±1,9 |

Gerçek değer sınırın 2 puan içindeyse, N=200'de gözlenen değerin sınırı aşma olasılığı ≈ %29; 1 puan içindeyse ≈ %39; 4 puan içindeyse ≈ %13. Sv 31 Boran'daki 46,7 (alt sınır 47) sınırdan 0,3 puan, yani 0,1 standart hata uzakta: bu tek koşu ne geçişi ne kalışı kanıtlar.

**Sonuç:** Nokta tahminine dayalı geç/kal kuralı, sınıra yakın hücrelerde yazı-tura gibidir. 3456 hücrede birkaç "ihlal" çıkması tek başına denge sorunu göstermez; sıfır ihlal de dengeyi kanıtlamaz.

### 3.2 Önerilen protokol yapısı (kural değişikliği kullanıcı onayı ister)
Özgün R28/R29 ölçütlerinden feragat edilmemesi talimatı geçerlidir. Bu yüzden öneri **ölçütü değiştirmek değil, belirsizliği görünür kılmaktır**:

1. **Önceden kayıt:** Koşudan önce bir dosyaya yaz: commit, N, tohum aralığı, hücre listesi, geç/kal kuralı, ikinci aşama kuralı. Dosyanın karması sonuç raporunda yer alsın.
2. **Üç sınıf raporla:** Her hücre için Wilson 95 % aralığı hesapla ve hücreyi "açıkça içeride", "açıkça dışarıda", "belirsiz (aralık sınırı kesiyor)" diye sınıflandır. Özgün sayım (nokta tahmini) aynen raporlanır; sınıflandırma yanına eklenir.
3. **İkinci aşama yalnız belirsizlere:** Belirsiz hücreler, önceden belirlenmiş tek bir yeni tohum bloğuyla N≥2000 koşulur. Sonuç ne çıkarsa kabul edilir; üçüncü deneme yoktur.
4. **Beklenen yanlış alarm sayısı:** Her hücrenin "gerçek değer gözlenen değer olsaydı ihlal olasılığı" toplanınca, protokolün kendiliğinden üreteceği ihlal sayısı tahmin edilir. Gözlenen ihlal sayısı bununla karşılaştırılır.
5. **Çoklu karşılaştırma:** Binlerce hücre tek tek test ediliyorsa "gerçek sapma" iddiaları için Benjamini–Hochberg yanlış keşif oranı denetimi kullanılır.

Wald aralığı (p ± 1,96·SE) %75–80 bölgesinde ve küçük N'de kötü kapsar; Wilson ya da Agresti–Coull tercih edilmeli.

### 3.3 Tohum avcılığını önleme
Kapanış kayıtlarında Sv 53, 1003M tohumunda 1 ihlal (78,8) verdikten sonra katsayı değiştirilip 1005M'de yeniden koşulmuş. Katsayı değişikliği tohumdan bağımsız bir gerekçeye dayanıyorsa meşrudur; ama bu örüntü tekrarlanırsa kabul, "geçene kadar dene"ye dönüşür.
**Önlem:** Tohum defteri (seed ledger): kullanılan her kabul tohumu, commit'i, sonucu ve **başarısız denemeler dahil** her girişim kaydedilir. Nihai rapor yalnız son başarılı koşuyu değil, o hücre için yapılmış bütün kabul girişimlerini listeler. Kalibrasyon, ön ölçüm, kabul ve istatistik tohum aileleri zaten ayrılmış; bu iyi uygulama sürdürülmeli.

### 3.4 Önce-sonra karşılaştırmasında varyans azaltma
Astra'nın "aynı tohum ve aynı üretim yolu" önerisi, simülasyon literatüründe **ortak rastgele sayılar** (common random numbers, CRN) yöntemidir. Aynı tohumla taban ve aday koşulunca iki sonuç pozitif ilişkili olur; farkın varyansı Var(A)+Var(B)−2Kov(A,B) ile küçülür ve küçük farklar çok daha az koşuyla görülür.
**Koşul:** Rastgele sayı akışları amaca göre ayrılmış olmalı (hasar zarı, kritik, yapay zekâ seçimi, eşya düşürme ayrı akış). Tek akış kullanılıyorsa, bir yerde bir ek çekiliş bütün sonraki çekilişleri kaydırır ve eşleşme bozulur; CRN'in yararı kaybolur. Fable bunu kaynakta denetlemeli; tek akış varsa, fark analizi eşleştirilmiş değil bağımsız örneklem gibi yorumlanmalı.

### 3.5 R29 Sv 60–65 kök neden ayrıştırması
Kayıtlarda Sur'da çift el seçeneklerin tek el kılıçtan 8–13 puan önde olduğu, ihlallerin Sv 60–65'te yoğunlaştığı yazıyor. Katsayı ayarlamadan önce hangi etkileşimin sapmayı ürettiğini ayırmak gerekir:

- **Lojistik regresyon:** `kazanma ~ seviye + sınıf + silah_tutuşu + nadirlik + eşya_kademesi + etkileşimler`. Büyük katsayılı etkileşim terimi kök nedeni gösterir. Tek tek hücreye bakmaktan daha az koşuyla daha net sonuç verir.
- **Bradley–Terry / Elo özeti:** Kurulumları tek bir güç ölçeğine yerleştirir; "baskın kurulum" var mı tek tabloda görünür.
- **Eşik davranışı:** Sv 53 Sur–Yaran'ın eşik davranışlı olduğu not edilmiş. Seviyeyi ve ilgili katsayıyı küçük adımlarla tarayıp kazanma oranının sıçrayıp sıçramadığını çiz; sıçrama varsa sorun dengede değil bir eşik/yuvarlama kuralındadır.
- **Bot politikası duyarlılığı (§5.3):** İhlal politikaya göre değişiyorsa katsayıya dokunulmaz.
- **Bastırılmış kurulum araması:** Kurulum listesi elle sayıldıysa, eşit bütçe sınırında rastgele ya da evrimsel arama ile listede olmayan baskın kurulum aranır. Bu bir kabul ölçütü değil, açık bulma denetimidir.

### 3.6 Bileşik sayım yerine tek sürüm
Plan doğru biçimde "aynı nihai sürümde 12–65 kapsamı" istiyor. Bayt bayt aynılık kanıtı (31d04f8 ↔ son kaynak) değişmeyen seviyeler için mantıklı bir kısayol, ama aynılık testinin kendisi de N=4 gibi küçük bir örneklemle yapıldıysa yalnız o yolları kapsar. Nihai kabulde tek komutla, tek commit'te, kullanılmamış tohumla 54 seviyenin yeniden üretilmesi en temiz kanıttır.

---

## 4. Ekonomi ve gelişim kabul yöntemleri

### 4.1 Köz toplamı ±5 %
"Nokta tahmini merkezlendi" ifadesi, ölçütün aralık olarak karşılandığını göstermez. Uygun yöntem **eşdeğerlik testi (TOST)**: hedef T için, %90 güven aralığının tamamı [0,95T, 1,05T] içindeyse eşdeğerlik kabul edilir.

Gereken koşu sayısı, koşular arası değişim katsayısına (CV) bağlıdır. Aralık yarı genişliği hedefin %5'inden küçük olmalı; ortalama hedefe tam oturuyorsa yaklaşık olarak N ≥ (1,645·CV / 0,05)² (TOST için %90 aralık). Örnek: CV 0,30 → N ≈ 98; CV 0,50 → N ≈ 271. Ortalama hedeften saparsa gereken N hızla artar. Önce 20–30 koşuluk ön ölçümle CV'yi tahmin et, sonra N'yi hesapla.

Dağılım çarpık ise (birkaç oyuncu toplamın çoğunu üretiyorsa) normal yaklaşım yerine **BCa bootstrap** aralığı kullanılmalı.

### 4.2 Kaynak–havuz (faucet–sink) hesabı
Köz, akçe, yakut ve eşya için aynı oyuncu profili ve aynı süreyle:
- Her kaynak (görev, PvE, yapay pazar alıcısı, günlük ödül) ve her havuz (tamir, örs, pazar vergisi, satın alma) için günlük akış tablosu.
- Oyuncu başına net birikim eğrisi; 30/60/90 günde para arzı. Net pozitif ve hızlanan bir eğri enflasyon belirtisidir.
- "Yapay pazar alıcı musluğu" ve "DD_BOTS varsayılanı" kullanıcı kararı bekliyor (01 dosyası). Bu iki ayarın her seçeneği için aynı tablo üretilirse karar veriye dayanır.

### 4.3 XP ve ilerleme günleri
160 koşunun ortalaması (39,2 / 36,7 / 31,3 / 27,7 gün) tek başına yetmez. Raporlanmalı:
- Yüzdelikler: P10 / P50 / P90 gün.
- Oyuncu profili başına (günde 20 dk, 60 dk, 180 dk gibi) ayrı eğri; hedef hangi profil için tanımlandıysa onun eğrisi kabul ölçütüdür.
- Duyarlılık: oturum süresi ±%20 değişince gün sayısının ne kadar değiştiği (tornado grafiği). En duyarlı parametre, sonraki ayarlamanın en riskli olduğu yerdir.

### 4.4 Kazanan ve kaybedenleri göster
Astra'nın "kaynak değişikliğinin kazananlarını ve kaybedenlerini belirt" maddesi için somut biçim: değişiklik öncesi/sonrası oyuncu profili × halk × sınıf tablosunda ilerleme günü ve kaynak birikimi farkı. Tek ortalama, bir grubun ciddi zarar görmesini gizleyebilir.

---

## 5. Simülasyonların güvenilirliği

### 5.1 Köken kaydı (provenance)
Her sonuç dosyasının başlığında: kaynak commit, çalışma ağacının temiz olduğu, paket karması, ENGINE_V, Node sürümü, işletim sistemi, tohum, N, komutun tamamı, başlama/bitiş zamanı. Özet betiği bu başlıkları karşılaştırır; farklı köken taşıyan satırları **toplamaz**, uyarı verir. Bu tek önlem, R28/R29'daki çapraz commit karışıklığının tekrarını önler.

### 5.2 Belirlenimcilik denetimi
- Aynı komut iki kez koşulunca çıktı bayt bayt aynı olmalı (Fable'ın `ayni_mi` yöntemi bunu yapıyor; her nihai koşuda bir seviye için tekrar edilmeli).
- Gizli belirlenimsizlik kaynakları: `Math.random` sızıntısı, `Date.now()`/zaman bağımlı kararlar, nesne anahtar sırası (sayı benzeri anahtarlar önce sıralanır), kayan nokta toplama sırası, `Map`/`Set` sırasına bağlı seçim, eşzamansız (async) yarış koşulları.
- **Motorlar arası fark:** ECMAScript, `Math.sin`, `Math.exp`, `Math.pow` gibi işlevlerin sonucunu "yaklaşık" bırakır; V8 ve JavaScriptCore son bitte farklı sonuç verebilir. Sonuç bir eşiğe (`Math.floor`, `<`) giriyorsa savaş farklı dallanır. Sunucu-otoriteli oyunda sunucu kanonik olduğu için etkisi sınırlı; ama Yapıt'ın yerel kipinde savaş iOS'ta JavaScriptCore ile hesaplanıyor. **Denetim:** Sabit tohumlu 100–200 savaşlık altın set; sonuç karmaları Node, Playwright Chromium ve Playwright WebKit'te karşılaştırılır. Fark çıkarsa, eski kayıtların yeniden oynatılması (replay 1024/1024) da yalnız Node'da geçerli sayılmalı.

### 5.3 Bot politikası geçerliliği
Simülasyon, oyuncuyu değil botu ölçer. "Uzmanlık aralığı dışı" ihlalleri özellikle bot karar kalitesine duyarlıdır.
- Aynı hücreleri en az iki ek politikayla koş: rastgele-yasal eylem ve basit açgözlü (en yüksek anlık hasar). Mevcut politika "akıllı" olanıdır.
- İhlal her üç politikada varsa denge sorunudur; yalnız birinde varsa politika sorunudur.
- Politika bir kurulumu (ör. çift el) diğerinden daha iyi oynuyorsa fark bot becerisinden gelir; bu, silah sınıfına göre politika kalitesinin ayrıca ölçülmesini gerektirir.

### 5.4 Uzun koşuların yönetimi
R29'un 24/54'te kalması, uzun koşuların oturum ömrünü aştığını gösteriyor. Bu depoda ayrıca "hiçbir test 3 dakikayı geçmesin" kuralı var.
- Koşuyu seviye × kurulum parçalarına böl; her parça <3 dk, kendi çıktı dosyasına yazsın.
- Bir bildirim dosyası (manifest) hangi parçanın bittiğini, karmasını ve kökenini tutsun; yeniden başlatınca yalnız eksik parçalar koşsun.
- Parçalar birleştirilirken köken başlıkları (§5.1) karşılaştırılsın.
- Ham satır dosyaları seviye başına 5–27 MB; 54 seviye × iki ölçüm gigabaytlara çıkar. Disk payı sabit olduğu için ham dosyayı özetle, karmasını kaydet, sıkıştır ya da sil; yeniden üretme komutu yeterli kanıttır.

### 5.5 Doğrulama ve geçerleme ayrımı
- *Doğrulama (verification):* Simülasyon kodu oyun kodunu doğru çalıştırıyor mu? Simülasyon oyunun gerçek savaş işlevini mi çağırıyor, yoksa ayrı bir kopyasını mı? Ayrı kopya ise kopyalar arasında sapma riski var; altın set (§5.2) iki yolda da koşulmalı.
- *Geçerleme (validation):* Simülasyon gerçek oynanışı temsil ediyor mu? Gerçek oyuncu verisi yok; en azından insan oyununa yakın birkaç elle oynanmış savaşın kaydı ile bot kararları karşılaştırılabilir.

---

## 6. 108 ekranlık görsel dönüşümün entegrasyon riskleri

### 6.1 Dosya ve boyut bütçesi
| Sınır | Durum | Risk |
|---|---|---|
| Sürüm başına 511 dosya | 445 kullanılıyor (Yapıt derlemesi 458'e çıktı) | 53–66 yeni dosyadan sonra yayın reddedilir |
| Sürüm başına 256 MB | 128,8 MiB | Yüksek çözünürlüklü sahne setleri hızla yaklaşır |
| Dosya başına 16 MB metin / 15 MB ikili | — | Base64 gömülü büyük JS dosyaları sınırı aşabilir |
| Yayın çağrısı başına 255 dosya / 64 MB | Fable 4 çağrı kullandı | Kısmi yayın, tutarsız ara sürüm |

**Önlem:** Sipariş listesine "dosya maliyeti" sütunu ekle. Ortak kit parçaları tek atlasa; sahneler halk ve ekran ailesine göre paketlere; ekran başına ayrı dosya yalnız büyük sahnelerde.

### 6.2 Gömme yöntemi ve bellek
Görselleri base64 olarak JS'e gömmek dosya sayısını düşürür ama:
- Boyutu ~%33 büyütür,
- JS ayrıştırmasını ana iş parçacığında uzatır,
- Aynı görsel bellekte üç kez bulunabilir (base64 dizgesi, Blob, çözülmüş bit eşlem).
Blob URL'ler `URL.revokeObjectURL` ile bırakılmazsa bellek geri dönmez.
**Önlem:** Büyük sahneleri ayrı dosya olarak yükle; gömmeyi küçük, sık kullanılan simgelere sakla. Ekrandan çıkınca o ekranın Blob URL'lerini bırak.

### 6.3 Kesirli ölçek ve atlas sızması
dpr 2,66'da CSS pikselleri tam cihaz pikseline denk gelmez. Atlas içindeki komşu parçalar kenarda görünür (ince renkli çizgi), 9 dilimli çerçevelerde dikiş oluşur.
**Önlem:** Atlas parçaları arasında en az 2 piksel boşluk ve kenar uzatma (extrude). Çerçeve ve düğmelerde CSS `border-image` (9 dilim) kullanılırsa köşeler esnemez; plan bu kusuru zaten kontrol listesine almış.

### 6.4 Saydamlık ve renk
- Yapay zekâ çıktılarında yarı saydam kenarda hale (koyu ya da açık kenar) sık görülür. Önceden çarpılmış/çarpılmamış alfa karışıklığı da aynı belirtiyi verir. Kontrol: görseli hem koyu hem açık zemin üstünde büyüterek incele.
- Kayıplı WebP alfa kanalında kenar bozulması yapabilir; alfa kanalı için kayıpsız ya da yüksek kalite (`-alpha_q 100`) kullan.
- PNG'deki gömülü ICC profili/gamma, tarayıcılar arasında renk farkı yaratır; sRGB'ye çevirip profili çıkar.
- Saydam alanı büyük görseller çözülünce yine tam boyut bellek harcar; gereksiz saydam kenarı kırp, konumu CSS ile ver.

### 6.5 Metin, dil ve yazı tipi
- Yazıların görsele basılmaması (planın kararı) doğru; giriş paneli örneği bunun nedenidir.
- İngilizce ve Türkçe uzunlukları farklı. Her yeni kabukta en uzun dizeyle (ya da %30 uzatılmış sahte metinle) taşma testi yapılmalı.
- **Türkçe büyük/küçük harf:** CSS `text-transform: uppercase` ve JS `toUpperCase()`, `lang` özniteliğine göre i/İ, ı/I dönüşümü yapar. Dil değişince `<html lang>` güncellenmiyorsa Türkçe başlıklar "ISTANBUL" gibi yanlış büyür, İngilizcede tersi olur. `toLocaleUpperCase('tr')` ve `lang` eşleşmesi denetlenmeli.
- Başlık yazı tiplerinde ğ, ş, ı, İ, ç, ö, ü glifleri gerçekten var mı denetlenmeli; yoksa tarayıcı sessizce yedek yazı tipine geçer ve satır yüksekliği değişir.
- Yazı tipi geç yüklenince yerleşim kayar; ekran testleri `document.fonts.ready` beklenmeden alınırsa kararsız sonuç verir.

### 6.6 Hedef durumun yeniden üretilebilirliği
Plan, 495 karenin farklı durumlarda alındığını ve 9 ekranın yanlış durumla eşleştiğini kaydediyor. Görsel kabulde en büyük zaman kaybı, aynı ekranı aynı durumda tekrar açamamaktır.
**Önlem (test aracı, oyun sistemi değil):** Her hedef için bir "durum fikstürü": hazır kayıt verisi + dil + halk + açılacak eylem dizisi. Test betiği fikstürü yükleyip ekranı açar; çekim her seferinde aynı durumdan alınır. Hareketli bölgeler (parçacık, ışık) testte kapatılır ya da maskelenir.

### 6.7 Dokunma hedefleri ve erişilebilirlik
- Planın 44×44 hedefi Apple'ın 44 pt önerisiyle uyumlu. WCAG 2.2'de en az 24×24 CSS px (AA, 2.5.8), önerilen 44×44 (AAA, 2.5.5).
- 880×406'da dikey alan dar; 44 px'lik başlık + 44 px'lik sekme + 36 px HUD ekranın %30'unu alır. İçerik alanı küçülünce kaydırma zorunlu olur; alt eylem düğmelerinin kaydırmada erişilebilir kalması plan maddesi, test edilmesi gerekir.
- Kontrast: yeni metal/doku zeminlerde metin kontrastı 4,5:1 (küçük metin) ölçülmeli; dokulu zeminde en kötü bölge ölçülür.

---

## 7. Mobil tarayıcı performansı ve varlık yükleme

### 7.1 Fiziksel sınır
Lighthouse/Chrome "Slow 4G" öykünmesi: ≈150 ms RTT, ≈1,6 Mbit/s indirme, 4× CPU yavaşlatma. 1,6 Mbit/s ≈ 200 KB/s eder; 37,2 sn'lik başkent yüklemesi en az ~7 MB aktarım demektir. Yeni grafikler eklenince bu süre doğrusal uzar.

**Bütçe önerisi (karar Fable/Fatih):** İlk etkileşim için kritik yol ≤ 1,5–2 MB ve en fazla 3–4 ardışık istek zinciri. Her ekran ailesi için "ilk görünüm baytı" bütçesi. Bütçeyi aşan görsel birleştirilmez.

### 7.2 Yükleme stratejisi
- **Kademeli yükleme:** Önce düşük çözünürlüklü yer tutucu (küçük, bulanık), sonra tam görsel. Kullanıcı ekranı hemen görür; ölçüm "ilk görünüm" ve "görsel tam" diye ayrılır (plan bunu ayırıyor).
- **Önden yükleme:** Kullanıcının bir sonraki muhtemel ekranı (Çanta açıkken Örs) boşta iken indirilir; `fetchpriority` ve `<link rel=preload>` ile kritik görseller öne alınır.
- **Kod çözmeyi ana iş parçacığından al:** `img.decode()` ya da `createImageBitmap` ile görsel ekrana eklenmeden önce çözülür; açılışta takılma azalır.
- **İstek zinciri:** Paketlenmiş JS iyi; dinamik `import()` zincirleri yavaş ağda her halka için bir RTT ekler.

### 7.3 Bellek
Çözülmüş görsel = genişlik × yükseklik × 4 bayt:

| Görsel | Çözülmüş bellek |
|---|---|
| 2340×1080 sahne | ≈ 10,1 MB |
| 2048×868 zafer görseli | ≈ 7,1 MB |
| 1024×1024 atlas | ≈ 4,2 MB |
| 768×1024 Yashka pozu × 7 | ≈ 22 MB |

iOS, sekme belleği aşınca uyarı vermeden sayfayı yeniden yükler (oyuncu için "oyun kendiliğinden başa döndü"). Sınır cihaza göre değişir ve belgelenmemiştir.
**Önlem:** Ekran ailesi başına çözülmüş bellek bütçesi; ölçüm Chrome DevTools bellek anlık görüntüsü ve izleme ile. Uzun oturum testinde (30 dk ekranlar arası gezinme) bellek eğrisi düz kalmalı.

### 7.4 WebGL/3B tarafı
- Telefonun tam dpr'si (2,66) ile çizim 2340×1080 ≈ 2,5 milyon piksel demektir. Çizim çözünürlüğünü dpr 2 ile sınırlamak piksel işini ≈ %43 azaltır; Düşük grafik kademesinde 1,5 düşünülebilir. (Uygulama kararı Fable'ın.)
- iOS arka plana atılan sekmede WebGL bağlamını kaybedebilir; `webglcontextlost`/`restored` olayları ele alınmıyorsa geri dönüşte siyah ekran görülür. Test: savaş sırasında uygulamayı arka plana al, 1 dk bekle, geri dön.
- Isıl kısma: 5 dakikalık sürekli savaşta kare hızı düşebilir; mevcut `dd_fps='30'` ayarı ölçümde ayrı satır olsun.

### 7.5 Ölçüm protokolü
- Aynı cihaz profili, aynı ağ öykünmesi, aynı kayıt, aynı ekran; soğuk (önbellek boş) ve sıcak (ikinci açılış) ayrı.
- Ölçülecekler: ilk görünüm, ilk etkileşim, görsel tam, indirilen bayt, istek sayısı, zincir derinliği, 50 ms üstü uzun görevler, çözülmüş görsel belleği.
- Her ölçüm 5 kez; ortanca ve en kötü raporlanır (tek ölçüm gürültülüdür).
- Öykünme fiziksel cihaz değildir; raporda "öykünme" ve "gerçek cihaz" sütunları ayrı tutulur (plan da bunu istiyor).
- Sıcak açılış Yapıt sunucusunun önbellek başlıklarına bağlıdır ve service worker yoktur. Sıcak açılışın soğuktan farkı gerçekten ölçülmeli; varsayılmamalı.

---

## 8. Claude Yapıtı ortamının teknik sınırları

Aşağıdakiler Yapıt aracının kendi belgelerinden ve bu projenin geçmiş yayınlarından derlendi.

### 8.1 Barındırma ve dosya sınırları
- Sürüm başına en fazla 511 dosya ve 256 MB; çağrı başına 255 dosya ve 64 MB; dosya başına 16 MB (metin) / 15 MB (ikili). Fazlası çağrıyı reddeder (projede 422 hatası görüldü).
- Yalnız standart web medya türleri sunulur. Fable `.m4a` ve `.bin` için bunu yaşadı. Yeni varlık türü eklemeden önce (ör. `.ktx2`, `.glb`, `.ogg`) yayın denemesi yapılmalı; projede GLB daha önce `.glb.js` olarak taşınmıştı.
- Harici kaynaklar CSP ile engelli: betikler yalnız izinli CDN'lerden, stil yalnız Google Fonts'tan; başka her şey **hata vermeden** engellenir. Oyunun bütün varlıkları Yapıt'ın kendi dosyaları olmalı.

### 8.2 Tarayıcı API kısıtları
| API | Yapıttaki davranış | Oyun için risk |
|---|---|---|
| `alert()` | Gösterilmez | Uyarı kaybolur |
| `confirm()` | Hemen `false` döner | **Onaylı işlemler sessizce iptal olur** (P0 adayı) |
| `prompt()` | Hemen `null` döner | Ad girme vb. akış kırılır |
| `<a download>` / betikle indirme | Çalışmaz | Kayıt dışa aktarma imkânsız |
| Panoya yazma | Tıklama içinde çalışır, bazı uygulamalarda reddedilir | Kayıt metnini kopyalama yedek yol olabilir |
| Service worker | Çalışmaz | Çevrimdışı ve önbellek denetimi yok |
| `window.open` | Çoğu izleyicide `null` | Harici bağlantılar `<a href>` olmalı |
| Ses | Yalnız kullanıcı etkileşiminden sonra | AudioContext ilk dokunuşta başlatılmalı |
| Tam ekran / yön kilidi | İsteğe bağlı, telefonda çoğu zaman yok | Yatay görünüm CSS döndürmeyle kalmalı |
| URL | Yalnız düz `#ad` geçer | Sorgu parametresiyle hata ayıklama bayrakları Yapıtta çalışmayabilir |

### 8.3 Depolama ve kayıt
- Her Yapıt kendi kökenindedir; `localStorage` yalnız o tarayıcıda, yalnız o bağlantıda yaşar. Aynı bağlantıya yeniden yayında korunur, **yeni bağlantıya taşınmaz**. Fable yeni Yapıt yayımladığı için eski Yapıtta oynayan oyuncunun kaydı yeni bağlantıda yoktur.
- Gizli pencerede, önizlemede ya da site verisi temizlenince depolama boş gelir ya da erişim hata atar. Fable'ın depolama sarmalayıcısı bunun için var; her okuma/yazma yolunun sarmalayıcıdan geçtiği denetlenmeli.
- Safari'nin izleme önleme politikası, kullanıcı etkileşimi olmayan sitelerde betikle yazılan depolamaya 7 günlük ömür sınırı uygular. Claude uygulamasının gömülü tarayıcısında ve gömülü çerçevede bu davranış ve depolama bölümlemesi ayrıca etkili olabilir. **Bilinmiyor; gerçek telefonda ölçülmeli:** kaydet, 8 gün sonra aç.
- Yapıt çalışma zamanı yetenekleri (kalıcı paylaşımlı depolama, izleyiciye dosya verme gibi) kullanıcı hesabında etkinse, kalıcı kayıt ve dışa aktarma için değerlendirilebilir. Bu bir ürün kararıdır (§11).

### 8.4 Yayın sonrası canlı kontrol
Özel Yapıt oturum açmış kullanıcı ister; otomatik tarayıcı testi canlı bağlantıya erişemez. Bu yüzden:
1. Yayından sonra Yapıt aracının `list scope=files` ve `read paths` çağrılarıyla yayımlanmış dosyaların karmalarını yerel bildirim dosyasıyla karşılaştır.
2. Yerelde Yapıt koşullarını taklit eden benzetim (Fable'ın `sandbox_sun.mjs`) **uzantı uyarlamasından sonraki** çıktıyla yeniden koşulmalı; kayıtlara göre son benzetim uyarlamadan önce yapıldı.
3. Telefonda kullanıcıya verilecek 10 maddelik kontrol: açılış; ilk dokunuşta müzik; bir efekt sesi (`.mp4` adlı AAC); çanta simgeleri (`.wasm` adlı paket); savaş başlat/bitir; satış onayı (§8.2 `confirm`); dil değişimi; uygulamayı arka plana al ve dön; sayfayı kapat-aç, kayıt duruyor mu; iOS sessiz anahtarı açıkken ses (Web Audio sessiz anahtardan etkilenebilir).

### 8.5 Yeniden yayın ve açık oturumlar
Yapıt yeniden yayımlanınca açık izleyicilere güncelleme "sessiz bir anda" gider; Yapıt, durumu korumak için `window.claude?.hot.snapshot / ready` kancası sunar. Oyun bunu kullanmıyorsa savaş ortasında sayfa yenilenebilir. En azından güncelleme öncesi kayıt yazılmalı; kancanın kullanımı Fable'ın kararı.

### 8.6 Uzantı uyarlamasının riskleri
- `.mp4` sunucu tarafından `video/mp4` türüyle sunulur. `decodeAudioData` türe bakmaz, içerikten çözer; `<audio>` öğesi AAC içeren MP4'ü Safari ve Chrome'da çalar. Risk düşük ama sınanmadı.
- `.wasm` `application/wasm` türüyle sunulur. Kod dosyayı `fetch().arrayBuffer()` ile okuyorsa sorun yok; `WebAssembly.instantiateStreaming` ile ya da türe bakarak işliyorsa bozulur. Kaynakta tek okuma yolunun hangisi olduğu denetlenmeli.
- Uyarlama dizge değiştirme ile yapılıyorsa (ör. `'.m4a'` → `'.mp4'`), dizge birleştirmeyle üretilen yollar kaçabilir. Yayın öncesi denetim: derlemedeki her istek yolunun yayımlanmış dosya listesinde var olduğunu karşılaştır (Playwright ağ günlüğünde 404 sayısı 0).

---

## 9. Fable'ın geliştirme sürecinde karşılaşabileceği kritik sorunlar

| Sorun | Belirti | Önleme |
|---|---|---|
| Oturum/bağlam kaybı | Yarım dal, yarım ölçüm (R29 24/54, `f4/t_son`) | Küçük commit; her adımda devam dosyası; uzun işler parçalı ve kaldığı yerden sürer (§5.4) |
| Ölçüm köken karışıklığı | Farklı commit sonuçları tek tabloda | Köken başlığı + toplayan betikte red (§5.1) |
| Kendi beyanına güvenme | "Geçti" yazılan ama yeniden koşulmamış test | Bağımsız doğrulayıcı raporları okumaz, git paketinden yeniden kurar ve komutları kendisi çalıştırır |
| Üretilmiş dosya çakışması | Paket eski kaynaktan kalmış | Üretilmiş dosyalar birleştirilmez, yeniden üretilir; paket tazeliği her commit'te |
| Disk payı dolması | "no space left on device" | Ham simülasyon çıktısını özetle-karmala-sil; ZIP'leri iş bitince sil |
| Aktarım sınırı | 400 MiB üstü ZIP gönderilemiyor | Kaynak ve git paketi ayrı; manifest SHA-256 ile; tek ZIP isteniyorsa ikili varlıkları dışarıda bırakıp yeniden üretme komutu ver |
| Uzak depo yok | Push yapılamıyor | `git bundle create --all` (etiketler dahil) + `git bundle verify`; teslimden önce bundle'dan temiz klon kurup test et |
| Yapıt ilk yayın reddi | "live version viewed değil" | Bu projede bilinen davranış: aynı çağrıyı tekrar gönder |
| Onaysız ürün kararı | Görsel sadakat için mekanik/ekonomi değişikliği | `ozellik` bayrağı (§2.2); mekanik değişiklik ayrı commit ve denge yeniden ölçümü |
| Görsel üretimin kod hızını aşması | Varlıklar birikir, entegrasyon gecikir | Sipariş, entegrasyon kapasitesine göre küçük partilerle; kabul edilmemiş varlık dosya listesine girmez |
| Türkçe dil hataları | "ISTANBUL", karışık TR/EN dizeler | §6.5 denetimleri dil testine eklensin |
| Test sahte başarısı | Tıklama, üst katmana rağmen geçiyor | `el.click()` yerine koordinatla dokunma; `elementFromPoint` örtme denetimi (§10.3) |

---

## 10. Teknik ve görsel değişikliklerin birbirini bozmasını önleme

Amaç: her birleştirmede iki soru otomatik cevaplansın: "Görsel değişiklik mekaniği değiştirdi mi?" ve "Mekanik değişiklik ekranı bozdu mu?"

### 10.1 Değişiklik sınıfı ve yol koruması
- Her commit başlığı sınıf etiketi taşır: `[gorsel]`, `[mekanik]`, `[arac]`, `[belge]`.
- `[gorsel]` commit'i mekanik yolları (sunucu, paylaşılan kurallar, denge verileri) değiştiremez. Basit bir betik commit'in dokunduğu yolları sınıfa göre denetler; ihlal varsa birleştirme durur.

### 10.2 Mekanik altın çıktı (golden master)
Teknik taban dondurulunca bir kez üret, sonra her birleştirmede yeniden üret ve karşılaştır:
- Sabit tohumlu savaş seti (her bölge, boss, PvP, toplu savaş) → sonuç karması.
- Eski kayıt yeniden oynatma 1024/1024.
- Kısa ekonomi anlık görüntüsü (sabit profil, 7 oyun günü → kaynak toplamları).
- Köz katkı testleri.
`[gorsel]` commit'inden sonra karmalar **bayt bayt aynı** olmalı. Değiştiyse görsel değişiklik mekaniğe sızmıştır. `[mekanik]` commit'inde değişmesi beklenir; o zaman ilgili denge ölçümü yeniden koşulur.

### 10.3 Etkileşim bütünlüğü
- **Örtme testi:** Her görünür düğmenin merkezinde `document.elementFromPoint(x, y)` o düğmeyi (ya da çocuğunu) döndürmeli. Döndürmüyorsa üstte görünmez bir katman tıklamayı yutuyordur. Bu test görsel katman eklendikçe en sık bozulan şeyi yakalar.
- **Gerçek dokunma:** Akış testleri `page.tap`/`page.mouse.click(x, y)` ile koordinattan yapılır. `el.click()` olay hedefini doğrudan çağırır ve örtmeyi gizler.
- **Eylem dumanı:** Her ekran ailesi için 1–3 asıl eylem (çantada sat, örste güçlendir, pazarda ilan ver, savaşa gir) uçtan uca, iki halkta.

### 10.4 Yerleşim değişmezleri (DOM ölçümü)
Her hedef ekranda, 880×406 ve 667×375'te:
- Görüntü alanı dışına taşan etkileşimli öğe yok.
- `overflow: hidden` öğelerde `scrollWidth > clientWidth` (kırpılmış metin) yok.
- Etkileşimli öğe kutusu ≥ 44×44 (ya da gerekçeli istisna listesi).
- Metin boyutu ≥ projedeki alt sınır (11 px).
Bu denetimler piksel karşılaştırmasından daha kararlıdır ve dil değişiminde de çalışır.

### 10.5 Görsel fark testi
- Playwright ekran karşılaştırması: animasyon kapalı, saat sabit, yazı tipleri yüklendikten sonra, durum fikstürüyle (§6.6), hareketli bölgeler maskeli.
- Matris: 2 halk × 2 dil × 2 boyut × hedef durum. 108 hedefin hepsi her birleştirmede gerekmez; değişen aile tam, diğerleri örneklem.
- Eşik küçük tutulur ve kabul edilen her fark yeni referans olarak commit'lenir; referans güncellemesi gerekçesiyle kaydedilir.
- Chromium ve WebKit ayrı referans kümesi kullanır (yazı tipi işleme farkı).

### 10.6 Performans kapısı
Her görsel birleştirmesinde §7.5 ölçümünün kısa sürümü (soğuk açılış + ilgili ekran): indirilen bayt, istek sayısı, çözülmüş bellek. Bütçeyi aşan birleştirme durur.

### 10.7 Kapıların sırası
```
[gorsel] commit
  → yol koruması (§10.1)
  → mekanik altın çıktı aynı mı (§10.2)
  → örtme + eylem dumanı (§10.3)
  → yerleşim değişmezleri (§10.4)
  → görsel fark (§10.5)
  → performans bütçesi (§10.6)
  → birleştir
```
İlk iki kapı saniyeler sürer ve en pahalı hataları (mekanik bozulma) en erken yakalar.

---

## 11. Kullanıcı kararı gerektiren noktalar (bu rapordan doğan)

1. **Sınır hücresi protokolü (§3.2):** Özgün nokta tahmini sayımı korunarak, belirsiz hücreler için önceden tanımlı ikinci aşama eklensin mi? Eklenmezse R28'in kalan 3 hücresi gibi durumlar ancak katsayı değişikliği ve yeni tohumla kapanır.
2. **Yapıtta kayıt kalıcılığı (§8.3):** Oyuncunun kaydı yalnız tarayıcıda mı kalsın, yoksa Yapıt'ın kalıcı depolama/dosya verme yetenekleri değerlendirilsin mi? Yeni Yapıt bağlantısına geçişte eski kayıtların taşınmaması kabul ediliyor mu?
3. **Performans bütçesi (§7.1):** İlk etkileşim ve ekran başına bayt/bellek bütçesinin sayısal değerleri.
4. **Bot politikası (§5.3):** R29 uzmanlık ölçütü hangi bot politikasıyla tanımlı sayılacak?
5. Önceden açık olan kararlar (01 dosyası) değişmedi: KO nadirlik ölçeği, Köz toplam düzeyi, Sv 53 yön değişimi, yapay pazar musluğu, DD_BOTS, Yashka görselleri, lisanslar.

---

## 12. Fable için uygulanabilir sıra önerisi

Bu sıra Astra'nın planını değiştirmez; planın ilk adımlarının önüne konacak ucuz güvenlik adımlarıdır.

1. Kaynakta `confirm(`, `prompt(`, `alert(`, `download` kullanımlarını tara (dakikalar; P0 adayı).
2. Ölçüm köken başlığını ve toplayan betikte köken denetimini ekle (araç, oyun kodu değil).
3. Teknik taban dondurulunca mekanik altın çıktı setini üret (§10.2).
4. Altın savaş setini Node + Chromium + WebKit'te karşılaştır (§5.2).
5. R29 için koşu öncesi protokol dosyasını yaz; kullanıcı onayı alınacaksa şimdi al (§3.2).
6. RNG akışlarının ayrık olup olmadığını denetle; CRN yorumunu buna göre seç (§3.4).
7. Sv 60–65 için politika duyarlılığı ve lojistik regresyon (§3.5, §5.3), sonra gerekiyorsa katsayı.
8. Görsel pilot öncesi: dosya/bayt/bellek bütçe tablosu ve gerçek tarayıcı ölçüsü (§2.3, §6.1).
9. Durum fikstürleri ve örtme testi (§6.6, §10.3); sonra Çanta/Örs pilotu.
10. Yayından önce uyarlanmış çıktıyla benzetim; yayından sonra karma karşılaştırma ve telefon kontrol listesi (§8.4).

---

## 13. Kaynaklar ve dayanak yöntemler

- Wilson, E. B. (1927). *Probable inference, the law of succession, and statistical inference.* JASA. (Wilson aralığı)
- Agresti, A., Coull, B. A. (1998). *Approximate is better than "exact" for interval estimation of binomial proportions.* The American Statistician.
- Benjamini, Y., Hochberg, Y. (1995). *Controlling the false discovery rate.* JRSS-B.
- Schuirmann, D. J. (1987). *A comparison of the two one-sided tests procedure and the power approach for assessing the equivalence of average bioavailability.* (TOST)
- Efron, B., Tibshirani, R. (1993). *An Introduction to the Bootstrap.* (BCa aralığı)
- Law, A. M. *Simulation Modeling and Analysis.* (ortak rastgele sayılar, varyans azaltma, doğrulama/geçerleme)
- Bradley, R. A., Terry, M. E. (1952). *Rank analysis of incomplete block designs.* Biometrika.
- Gelman, A., Loken, E. (2013). *The garden of forking paths.* (çoklu deneme ve seçici raporlama riski)
- ECMAScript Language Specification, `Math` nesnesi: işlevlerin "implementation-approximated" tanımı.
- W3C WCAG 2.2: 2.5.5 Target Size (Enhanced), 2.5.8 Target Size (Minimum).
- Apple Human Interface Guidelines: en az 44×44 pt dokunma hedefi.
- WebKit blog (2020): *Full Third-Party Cookie Blocking and More* — betikle yazılan depolamaya 7 günlük sınır.
- Chrome Lighthouse belgeleri: ağ ve CPU kısıtlama (Slow 4G) ayarları.
- Playwright belgeleri: ekran karşılaştırması (`toHaveScreenshot`), saat denetimi, WebKit motoru.
- Claude Yapıt aracı belgeleri: dosya/boyut sınırları, CSP, depolama, `confirm/prompt/alert`, indirme ve sıcak güncelleme davranışı.

Not: Kaynaklar bu raporun yöntem önerilerini dayandırmak içindir; bu çalışmada web taraması yapılmadı, belge sürümleri ve sayılar (özellikle tarayıcı davranışları) uygulama sırasında güncel belgeyle teyit edilmelidir.
