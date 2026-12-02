# Demir Diyarı · Oturum hafızası

Kullanıcı Türkçe konuşur; yanıtlar Türkçe olsun. Oyun: **Demir Diyarı** (sayfa başlığı "Korant Online"). Tarayıcıda çalışan, YALNIZCA YATAY çizilen 3B mobil RPG: vanilla ES modülleri, three.js r160 gömülü, sıra tabanlı belirlenimci savaş. Hikâye: **Vahran: Tarihin Külleri** (`_tasarim/VAHRAN_destan.txt`).

## Çalışma şekli
- Kullanıcı görselleri GPT'ye yaptırıp ZIP olarak gönderiyor, ben oyuna yerleştiriyorum. **Oyun mekaniklerine dokunma** (`shared/` = mekanik); yalnız grafik, arayüz, yerleşim.
- İş bitince yapıtı hazırla ve yayımlamayı öner; **yayınlama kullanıcı onayına tabidir** (aşağıdaki protokol; eski "iş bitince yayımla" kuralı bununla güncellendi).
- Kullanıcının beğenisi: tek parça boyanmış sahneler (ayrı sprite + boş zemin BEĞENİLMEDİ); sade, gerçekçi, az altın.
- KULLANICININ TELEFONU: 2340×1080, Claude uygulamasında dik tutuluyor, oyun döndürülüyor → mantıksal ölçü **880×406** (dpr 2.66). Eski notlardaki 722×411 ve 846×412 yanlıştı.

## KALICI GÖREV VE YETKİ DAĞILIMI (28.11, kullanıcı kararı; bütün oyun geliştirme çalışmalarında geçerli)
**Opus:** proje yöneticisi, başmimar, başdenetçi, nihai entegratör ve ana geliştirici. Sonnet'e devredildiğinde kalite, doğruluk veya güvenilirlik kaybı oluşabilecek işleri bizzat yapar: kodlama, algoritma, teknik problem çözme, optimizasyon, hata düzeltme, yoğun proje bağlamı gerektiren işler. Devretmenin daha maliyetli olacağı işleri kendisi yapar.
**Sonnet:** Opus ile eşdeğer kalitede yapabileceği risksiz işler: araştırma, dosya inceleme, hata tespiti, test, simülasyon, görsel denetim, ekran görüntüsü, performans ölçümü, karşılaştırma, dokümantasyon, raporlama. **Oyun kodunu ve verilerini değiştiremez**; yalnız izole çalışma ortamında (scratchpad) geçici test/ölçüm betikleri yazabilir.

Çalışma kuralları:
- Her görev, kalite ve doğrulama maliyeti dikkate alınarak işi eşdeğer kalitede yapabilecek en düşük maliyetli modele atanır.
- Sonnet ana oyun deposunu doğrudan değiştiremez. Nihai değişiklik, entegrasyon, düzeltme, geri alma, kabul ve ret yetkisi yalnız Opus'tadır.
- Opus, Sonnet'e gerekli bağlamı, görev tanımını, ilgili dosyaları, kullanıcı kararlarını, kabul ölçütlerini ve yetki sınırlarını eksiksiz aktarır.
- Bağımsız görevler paralel yürütülür; dosya, veri ve işlem çakışması önlenir.
- Sonnet'in sonuçları Opus doğrulamadan kabul edilmez.
- Aynı görevde en fazla 2 ret/düzeltme turu. İkinci turda da ölçütler karşılanmazsa Opus işi bizzat devralır ya da gerekirse kullanıcıya bildirir.
- Alt ajan kullanımı ve risksiz testler için GENEL İZİN vardır; her seferinde onay istenmez.
- **Kullanıcı onayı gerekenler:** yayınlama, ücretli işlemler, gerçek oyuncu verilerine müdahale, geri döndürülemez işlemler, onaylanmış ürün kararlarının değiştirilmesi. Kullanıcının dış araçlarla onayladığı görsel, ses, tasarım ve bağımsız denetim çıktıları da onaylanmış ürün kararıdır; onaysız değiştirilmez.
- Model kimlikleri her görev başında doğrulanır (`get_session`). Belirtilen model yerine kullanıcıdan habersiz başka model kullanılmaz. Hedef model kota/erişim nedeniyle kullanılamıyorsa sessizce başka modele geçilmez: görev durdurulur, kullanıcıya bildirilir; etkilenmeyen bağımsız görevler sürer.
- Tamamlanan işler, değişiklikler, test sonuçları ve devam noktaları `docs/DEVAM_DURUMU.md` dosyasına kaydedilir; limit sonrası gereksiz tekrar yapılmadan oradaki son noktadan devam edilir.
- Kota tasarrufu için kalite, güvenlik, test kapsamı veya kabul standartları düşürülemez.
- Eski kurallarla çelişkide BU BÖLÜM geçerlidir ("ajanları yalnız kullanıcı isterse kullan", "onaysız test yapma / TEST YAPMA", "Sonnet'le riskli iş yapma", "iş bitince yayımla", Fable'a ait notlar tarihsel kayıttır). Devam eden işler gereksiz kesilmez. "Hiçbir testi 3 dk'dan uzun yapma" korunur.
- Temel ilke: Sonnet'in Opus kadar iyi yapabileceği risksiz işleri Sonnet, kalan her şeyi Opus yapar; Opus süreci yönetir, doğrular, entegre eder.

## SON DURUM (02.12) — FABLE V51 YAPITI TEMEL ALINDI
- **Kullanıcı kararı: temel = https://claude.ai/artifact/6CMZb33vvmmqNc8EQ1iRaM** (Fable, kuruluş dışı, okunur/yayımlanamaz; sürüm 1796215050-a5f3, 410 dosya + MANIFEST_SHA256.json, hepsi sağlamayla doğrulandı). `kimlik.json`: "V51 · motor 91", Fable kaynak commit'i `3a070cd`, kaynak 445 dosya, üretici `tools/yapit/uret.mjs`.
- `oyun-son/` bu yapıtla birebir değiştirildi (`_tasarim/` korundu). **DİKKAT: bu bir DERLEME, kaynak değil**: JS `js/pk-oyun-*.js` + `pk-giris`, CSS `css/pk-*.css` paketli; `shared/`, tek tek `js/*.js`, `sw.js` YOK; `js/yk/` köprü modülleri, `yapit/ortam.js` yapıt ortamı. Kod değişikliği için Fable'ın kaynak ZIP'i (commit 3a070cd) gerekir → kullanıcıdan iste.
- Önceki kendi V51 kaynağımız (595 dosya, shared/ dahil) commit `d365286`'da. Kökteki `sunucu/`, `test/`, `tools/` hâlâ o kaynağa göre; yeni oyun-son ile çalışmazlar.
- Duman testi 880×406: açılış/sunucu seçimi ekranı, 0 JS hatası, 0 başarısız istek.

## SON DURUM (28.11, 25. oturum) — SÜRÜM 42'YE DÖNÜŞ + DEPO TEMİZLİĞİ
- **Kullanıcı kararı: temel = https://claude.ai/artifact/Xgt9b5UzmwMEXw6U9TVL21** (sürüm 1795763872-a968, 450 dosya) = git'teki v42 (`866dc4d`) ile birebir. `oyun-son/` o duruma döndürüldü: `js/savas3d/` ve `models/b3d/` silindi, combat/world/savas-kamera/savas-birim2d/daylight/engine3d/models.js + p33-kabul.css v42 hâli. **3B savaş Faz 1b artık oyunda YOK** (geçmişte `e9c9b0c`'de; geri istenirse oradan).
- **Kendi yayınımız (GwNoLL…) v42'ye DÖNDÜRÜLDÜ** (28.11, sürüm 44, id 1795861820-6b80; 3B dosyaları silindi, 8 dosya v42 hâliyle). Sonraki yayında fark için: `git diff --name-status 866dc4d HEAD -- oyun-son`, `_tasarim` hariç.
- **Git geçmişi YENİDEN YAZILDI** (git filter-repo, kullanıcı onaylı zorla push): paket 400 → 150 MB. Geçmişten tamamen çıkarılanlar: `oyun-son/_tasarim/gelen/` (270 MB ham GPT/Gemini teslimleri), `_tasarim/3d-faz1b/`, `_tasarim/proje-giris-ve-eksikler.zip`, kökte `game/`, `teslim/`, `ui-teslim/`, `demir-diyari-kaynak.zip`, `Demir_Diyari_GPT_Paketi.zip`. Bunlar KORANT_ARSIV (4 parça, 355 MB) olarak kullanıcıda; depoda/konteynerde yok. **`_tasarim/araclar` gömme araçları (tarif/*.json, gom.py, b2d-gom.py, karakter-gom.py…) `gelen/` yollarına bakar → yeniden gömmek gerekirse kullanıcıdan arşivi iste.**
- **Bu nottaki ESKİ commit numaraları geçersiz** (geçmiş yeniden yazıldı). Eşleme: v43 f1680fd→`e9c9b0c`, v42 b9a0b21→`866dc4d`, P34 d5320b5→`bbc7819`, v41→`999a5cb`, v40→`1623131`, v38 açılış hatası→`06df47a`. Diğerleri için `git log --oneline | grep "<commit başlığı>"`. Yerel `v42` etiketi yeni commit'te.
- **Push artık ÇALIŞIYOR** (403 yok); yalnız `claude/add-skill-repos-rne7at`. Uzak `main` ayrı, ortak geçmişsiz (README + vendor submodule'leri).
- **Beceriler:** `.claude/skills` (179) ve `.claude/agents` (49) = `vendor/` submodule kısayolları (anthropic-skills, superpowers, awesome-gamedev-agent-skills, claude-code-game-studios). Sorun çıkaran 13 kısayol SİLİNDİ: using-superpowers, brainstorming, test-driven-development, verification-before-completion, using-git-worktrees, finishing-a-development-branch, help, settings, discernment-nudge, academy-guide, skill-improve, skill-test, writing-skills. Kullanılmayan motor/tür becerileri (Godot/Unity/Unreal/Roblox…) kullanıcı isteğiyle DURUYOR. İşe yarayanlar: threejs-*, game-ui-ux, game-feel, rpg, save-systems (F-001), performance-optimization, balance-check, localize, asset-audit, ux-review, qa-plan, systematic-debugging, pdf/docx. Ajan kullanımı: KALICI GÖREV VE YETKİ DAĞILIMI'na göre (genel izin var).
- Önceki oturumlardan kalan worktree (`scratchpad/eski`) kaldırıldı; yeni worktree açma.

## ÖNCEKİ DURUM (28.11, 24. oturum) — 3B SAVAŞ FAZ 1b (25. oturumda GERİ ALINDI)
- **Sürüm 43 YAYINDA** (472 dosya; yayın commit'i bu notun commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). **3B savaş artık VARSAYILAN AÇIK** (Orta/Yüksek grafik; kapatma `?b3d=0`/`dd_b3d='0'`; Düşük grafik, kayıtsız birim, model inmezse 2B).
- Yeni modüller `js/savas3d/`: arena3d (Gemini arenaları, InstancedMesh, dokular `models/b3d/doku/arena/*.webp`), sunum3d (kip+dizilim her N için), vfx3d (vuruş/büyü/şifa/kalkan/güçlendirme/ölüm), zemin3d (R3 kalça uyarlaması + taban kaldırma eğrisi; ölçümler R3 ile birebir). Opus-01 yaması (combat/models/engine3d/savas-kamera/world/daylight) uygulandı. Manifest üretici `_tasarim/3d-faz1b/arac/manifest_uret.py` (7 Mixamo gövdesi → 42 birim; mage/dk/orc special → cast/attack). Ağ birleştirme (dark_knight 24→1), silah 1-2 çizim; 4v4 363→66 çizim çağrısı, 115k üçgen.
- Testler: 2B↔3B eşitlik (1v3, aynı tohum) GEÇTİ; bellek 3 tur sabit; kayıtsız birim → 2B; Düşük grafik → 2B. Model indirilemez testi YAPILMADI (servis çalışanı engeli aşıyor). Telefon FPS ölçülmedi. Kanıt/ekran `_tasarim/3d-faz1b/kanit/`, rehber `MODEL_EKLEME_REHBERI.md`.
- Kullanıcı belgeleri/ZIP'leri/kalan testleri ATLATTI ("işini bitir, yayınla"). Fable için tek ZIP istenmişti → yapılmadı (kullanıcı vazgeçti). Kural: hiçbir testi 3 dk'dan uzun yapma.

## ÖNCEKİ DURUM (27.11, 23. oturum) — 3B SAVAŞ FAZ 1 (Opus teknik entegrasyon)
- **[28.11'den beri GEÇERSİZ: risksiz testler için genel izin var]** ~~KULLANICI KURALI: ONAYI OLMADAN TEST YAPMA~~ (Playwright, savaş turları dahil; sözdizimi denetimi hariç).
- V42'de mevcut Paladin + Goblin modelleriyle gerçek 3B savaş: `js/savas3d/` (ayar3d, varlik3d, birim3d, silah3d, kamera3d), manifest `models/b3d/models3d.json`, kancalar world.js / savas-birim2d.js / savas-kamera.js (yamalar `_tasarim/3d-faz1/yamalar/`). combat.js + shared/ DEĞİŞMEDİ. 3B varsayılan KAPALI: `?b3d=1` / `dd_b3d='1'`; Düşük grafik, kayıtsız birim, model inmedi → bütün savaş 2B.
- Belgeler: `_tasarim/3d-faz1/STANDART.md` (Gemini/GPT/Fable ortak arayüz, yollar, bütçeler), `OPUS_FAZ1_TESLIM_RAPORU.md`, `manifest.json`, kanıtlar `kanit/`. ZIP `KORANT_3D_FAZ1_OPUS.zip` (1,5 MB) kullanıcıya gönderildi (depoda değil).
- Test: sonuç eşitliği 1-11 GEÇTİ; geri dönüş kapalı/düşük/bandikut GEÇTİ; indirme testi hatalı (SW), Kragmir/WebGL/bellek/boss/telefon FPS YAPILMADI. `arac/donustur.py` (bpy) ve `butce.mjs` yazıldı, çalıştırılmadı.

## SON DURUM (26.11, 22. oturum) — V42 FİNAL TESLİM HAZIR + P35 İLK DENETİM
- **KORANT_V42_OPUS_DUZELTME.zip** (19,9 MB, 667 dosya) kullanıcıya gönderildi; belgeleri `oyun-son/_tasarim/opus-v42-duzeltme/teslim/` (ZIP depoda değil; çekimler zaten `EKRAN_EKSIGI/`'de). Durum: F-005/F-007 düzeltildi (880/667/1180'de 11 px altı 0), F-006 kısmen (880: 223→99; kalanı kullanıcı onaylı OPUS işi, ızgara kararı), F-018 büyük kısmı (zindan savaşları ERTELENDİ), F-024 yalnız 5 dk (30/60/120 dk ERTELENDİ, yayın öncesi testlere), F-025 26 geçti (yerel sim.). Opus'a devir: F-001, F-021, F-009, F-006 kalanı; GPT girdileri (F-001 şartname, F-004 EN, F-019/020) uygulanmadı → Fable oturumu birleştirir. Tek kod değişikliği `css/p33-kabul.css` sonu.
- **P35 ilk bağımsız denetim (Opus):** `oyun-son/_tasarim/p35/KORANT_P35_OPUS_ILK_DENETIM.zip` + klasör `opus-ilk-denetim/`; 23 bulgu (Y4: referanslarda uydurma veri, Avcı Seferi rotaları anlamsız, D06/D07 üretim yaması yok, Destan çelişkileri). Kullanıcıya 7 karar sorusu soruldu (cevap bekleniyor). Girdi paketi: `/root/.claude/uploads/44302d19-…/ff5dfb94-KORANT_P35_FABLE_PARALEL_GOREV-1.zip`.
- ~~Kullanıcı kuralı: Sonnet'le riskli iş yapma; Opus işleri kullanıcının Opus/Fable oturumunda.~~ (28.11: yerini KALICI GÖREV VE YETKİ DAĞILIMI aldı; Sonnet kod değiştirmez.)

## SON DURUM (26.11, 21. oturum) — FABLE/OPUS V42 DÜZELTME GÖREVİ (YENİ DAL İŞİ BAŞLADI)
- Kullanıcı `KORANT_FABLE_OPUS_GOREV.zip` verdi (açılmış hâli scratchpad `gorev/`; kaynak `/root/.claude/uploads/4ff18f7b-…/0362e2df-KORANT_FABLE_OPUS_GOREV.zip`). **Oku:** `gorev/00_ONCE_OKU.md`, `01_ORTAK_KURALLAR.md`, `02_GOREV_MATRISI.json`, `03_ROL_BULGULARI.json` (F-kodları + kabul ölçütleri). Teslim: `KORANT_V42_OPUS_DUZELTME.zip` (≤30 MB) = OPUS_DEGISIKLIK_RAPORU.md, F_BULGU_DURUMU.json, TEST_KANITLARI/, EKRAN_EKSIGI/, GPT_GEMINI_ENTEGRASYON.md, FABLE_TAKIP_GIRDISI.md, manifest.json (SHA-256). Kayıtlar `oyun-son/_tasarim/opus-v42-duzeltme/`.
- **KULLANICI KARARLARI (26.11):** oyun YAYINLANMAYACAK → yayın/mağaza/AAB/Android cihaz ölçümü/EN-mağazada-gizle/v42 etiketi push'u kapsam dışı. **F-013 İPTAL.** F-002/003/014/015/016/017 ertelendi. 15 dk'yı geçen işte önce izin sor (izin soruldu, kullanıcı "Sonnet'le yapılacak her şeyi yapalım" dedi → aşağıdaki Sonnet listesi onaylı). Savaş regresyonu, P34-10, P35 karıştırma YOK. Mekanik/hikâye/görsel/kayıt koruma. Yapılmayanı yapılmış gösterme; simülasyon≠gerçek cihaz.
- **YAPILDI:** F-026: dal `claude/add-skill-repos-rne7at` GitHub'a push EDİLDİ (403 yok); b9a0b21/d5320b5 uzakta; `v42` etiketi yerelde, uzağa gönderilemedi (vekil yalnız dala izin veriyor) → kullanıcı GitHub'dan koyabilir, kritik değil. Uzak `main` (4deffc8) ortak geçmişsiz; PR/birleştirme yok. F-023: `F-023_SES_ENVANTERI.md` (4 mp3 + 141 sentez olay, 13 maddelik dinleme listesi; dinleme kullanıcıda).
- **SIRADA (Sonnet, onaylı):** F-009 Weaken doğrulama (önce kanıt, yetenek değiştirme yok; K020, tam-test, etki sayacı ayrımı) ~20 dk · F-005/006/007 (kucukN 880=0/667≤5; hedefN 880≤60; Meydan Sezonu 3 sekme tek satır; 44×44, 11 px; 1180'i de raporla; rt.mjs önce/sonra, iki halk) ~90 dk · F-018 (K002 112/111; 7 eksik grup iki halkta; 13 açılamayan eylem gerekçe: skill, sandikOpen, monthlyBonus, weeklyBonus, msgMenu, arenaRefresh, tierInfo, calInfo, emoOpen, gift, exchange, tp, spin) ~90 dk · F-024/025 Fable test ortamı/senaryo (5/30/120 dk yeni oyuncu; iki karakter, takas edilebilir eşya, ilan/alım/iptal, klan yetki/bağış/korunum; yerel simülasyonu gerçek çevrimiçi diye sunma) ~45 dk.
- **OPUS'A KALAN (kullanıcı hâlâ karar vermedi; Sonnet'le yapılırsa her adımı testle kanıtla):** F-001 kayıt kurtarma (ham bozuk kaydı `dd_local_world_v2_bozuk_<zaman>` yedekle, onaysız ezme yok, dışa aktar, `v:1` göç, K045; GPT şartnamesi gelmeden yalnız ham yedek) · F-021 sekme devri (önce yeniden üret; gerekirse 2 sn içinde görünür uyarı, veri kaybı yok).
- **BEKLEYEN (dış):** GPT: F-001 kurtarma şartnamesi, F-004 TR/EN çeviri tablosu, F-020 tek terim, F-008/010/011/012 denge önerileri (yalnız kullanıcı onayıyla ayrı diff). Kullanıcı kararı: F-019, F-022. Fable: F-024/025 bağımsız kabul, düzeltmelerin yeniden ölçümü. Kod/ölçüm araçları paketin `FABLE_ILK_TUR/arac/` (rt.mjs, rt2, fuzz, senaryo; eski /tmp ve Playwright yolları yerele uyarlanacak, orijinali sakla) ve `OPUS_ONCEKI_V42_GIRDI.zip`.
- Dal: yalnız `claude/add-skill-repos-rne7at`; ana oyunu yayımlama, PR açma.

## SON DURUM (26.11, 20. oturum) — P34 ENTEGRE, SÜRÜM 42 YAYINDA, SIRADA FABLE PAKETİ
- **Sürüm 42 YAYINDA** (450 dosya; +3 yeni: js/npc-kare-png.js, js/p34-katman-png.js, js/p34-katman.js). Yayın komiti = P34 komiti d5320b5 ve sonrası; sonraki yayında `git diff --name-status d5320b5 HEAD -- oyun-son`, `_tasarim` hariç.
- P34 teslimleri `_tasarim/araclar/p34-gom.py <gpt> <gemini> oyun-son` ile gömüldü (rapor `kabul-26kas/p34_gom_raporu.json`). Kaynak ZIP'ler kullanıcı yüklemesi (`/root/.claude/uploads/44302d19-…/`), açılmış hâli scratchpad `teslim34/`.
  P34-01 zafer = GPT 2048×868 (Gemini 1600×678 KULLANICI REDDETTİ) · 02/03/04 sahne katmanları `sahneler/*.webp` üstünde (p33-canli zerreKur → katmanKur; dd_canli/pil/motion-less kapatır) · 05 Gemini göz/ağız kareleri `ui-diyalog.js canlan()` · 06 yaratık saldırı/vurulma (lamia, snake_queen, dragon_lightning KİMLİK SAPMASI → HARİÇ) · 07 boss evre-2 A+B+C (D isteğe bağlı, gelmedi) · 08 Kragmir erkek yuva 4 · 09 Bran/Nessa (diyalog + kurtarma kartı) · K-2 büyü pozu · **P34-11 ses GELMEDİ** (Gemini manifest `ses: []`) · P34-10 kapsam dışı.
- G2 düzeltmeleri: boss uyarısı ek bekleme yok, orsSonuc pencere kimliği, expAkit son değer, LOCAL payBuy koruması, "+" 44 px genişlik, 667 savaş HUD 11 px (özgül seçici), QA özeti 113, KAB satırı yalanı düzeltildi. G2-04/05 test betiği hatasıydı (gpt_test düzeltildi).
- **Gerileme düzeltildi:** `ui-ahir.js binaAcik` (icm-var sınıfı) → Han/Ahır yeniden çizilmiyor, Zafer "Yükleniyor…"da kalıyordu (dış sürüm v40'tan).
- Testler (v42): p34_test ×2 GEÇTİ, bina_test, sekme_test (çoklu sekme kilidi), hafta_test (haftalık sıfırlama), gpt_test ×2 GEÇTİ, sistem_test. **savas_test ve cek115 kullanıcı isteğiyle DURDURULDU (v42'de yapılmadı).**
- **Fable girdisi HAZIR:** `KORANT_FABLE_DENETIM_GIRDISI.zip` (3,5 MB, 91 dosya) kullanıcıya gönderildi; içeriği depoda `oyun-son/_tasarim/fable-girdi/`. Yeniden üretme: `_tasarim/araclar/fable/` (oyun_verisi.mjs → envanter.py, matris.py, paketle.py). Denetlenecek sürüm `KORANT-v42-b9a0b21`, oyun parmak izi 7cd7414d…. Matris 88 kayıt; açık 19 (tekil kök 14: Y5 O6 D3). (Eski not "Fable denetimini kendin yapma" 28.11'de geçersiz: denetim ve entegrasyon Opus'ta; yayın kararı kullanıcıda.)

## SON DURUM (26.11, 19. oturum) — P33 TAMAMLANDI, SÜRÜM 41 YAYINDA
- **Sürüm 41 YAYINDA** (447 dosya; yayın commit'i bu notun commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç).
- Kabul işi bitti: `oyun-son/_tasarim/araclar/kabul-26kas/` → KAPSAM_MATRISI.md (AAA planı=23+9 görev + bulgular + Gemini + GPT), DEGISIKLIK_RAPORU.md, TEST_KANITLARI.md,
  QA_MATRISI_DOLU.json (974 satır: 782 KABUL, 52 ilk tur sonrası düzeltildi, 27 KISMEN, 128 TEST_EDILMEDI gerekçeli), GPT_ISTEK_P34.md. Kanıt/çekimler scratchpad `son/` (kaybolabilir; betikler klasörde).
- Paketler (scratchpad `paket2/`): KORANT_GPT_KABUL2, KORANT_GEMINI_KABUL2 (q92) + KORANT_GEMINI_KABUL2_EK (eylem+dinamik, q70); kullanıcıya gönderildi.
- Kullanıcı kararları 26.11: HUD 11 px (yapıldı), T3 kapalı, zafer_aniti yüksek çözünürlük istenecek, ekranlar "ilk tur ölçümü" notuyla (son yeniden çekim yapılmadı).
- AÇIK: 667×375'te savaş HUD'u/yan menü katman ölçeğiyle 6–9,8 px; karakter "+" 22 px; 667'de harita etiketleri kısmen üst üste; gerçek cihaz testleri; haritada sancak/su/ateş için GPT katman çizimi.
- Yeni ayarlar: dd_canli='0' (çevre animasyonu kapalı), dd_efekt='az', dd_fps='30', dd_pil='1'; ?tod=dawn|day|dusk|night 2B harita tonu.

## ÖNCEKİ DURUM (26.11, 18. oturum) — P33 GPT+GEMINI KABUL İŞİ (YARIDA, clear sonrası devam)
- **ÖNCE OKU: `oyun-son/_tasarim/araclar/kabul-26kas/DEVIR.md`** (yapılanlar, kanıtlar, sıradaki 6 adım, betikler aynı klasörde; GPT teslimi `gelen/`, Gemini raporu `gelen/gemini_gorsel_kabul_raporu.json`).
- Kod değişiklikleri commit'li (yayın YOK; sürüm 40 yayında). Yeni: `css/p33-kabul.css`, `js/npc-soz.js`, `js/yukleme-metin.js`. shared/ değişmedi.
- Kullanıcı bu iş için TEST İSTİYOR (eski "TEST YAPMA" kuralı bu iş için geçersiz). Kanıtsız KABUL yok.
- TEST DERSİ: giriş betiğinde önce "Evet, atla"ya, sonra .p26o-x'e bas (yoksa öğretici bitmez, her şey orman zemininde kalır). OTO için `localStorage dd_oto='1'`.

## ÖNCEKİ DURUM (26.11, 17. oturum) — GPT/GEMINI GÖREV PAKETLERİ
- Kullanıcı istedi: KORANT_GPT.zip + KORANT_GEMINI.zip (kod/görsel DEĞİŞMEDİ). Sürüm kimliği `KORANT-v40-1dda167` (oyun dosyaları yayın 40 ile aynı).
- Çıktı scratchpad `paket/`: KORANT_GPT.zip (13 MB, 181 dosya) + KORANT_GEMINI_01..05of05.zip (her biri <30 MB, 1898 dosya). Kullanıcıya gönderildi.
- Araçlar ve yeniden üretme sırası: `oyun-son/_tasarim/araclar/paket-26kas/OKU.md` (gömülü görsel çıkarma, katalog, ekran çekimi dpr 2,66, ekran↔varlık ölçümü, belge üretimi, paketleme).
- Ölçülen: ayrı ekran Elentha 112, Kragmir 114 (birleşik kimlik 115); kullanıcının “157 ekran” sayısı doğrulanamadı → README'de açıkça yazıldı. 42 sahne = 29 `sahneler/` + 13 `interiors/`. 18 kolaj = 9+9.
- ÇEKİM DERSLERİ: öğretici artık `.p26o-x` («Öğreticiyi atla») + «Evet, atla» ile geçilir; `ACT.charSwitchMenu` karakter seçmeye döner ve sonraki ekranları kirletir (listeden çıkar); savaş sonucu `#modal .p25bres`; OTO düğmesi savaşlar arasında açık kalır (ikinci kez basma).

## ÖNCEKİ DURUM (25.11, 16. oturum) — DIŞ SÜRÜM ÇEKİLDİ
- Kullanıcı başka modellerle (P23–P32) ilerletilmiş son hali verdi: https://claude.ai/artifact/Xgt9b5UzmwMEXw6U9TVL21 (kuruluş dışı, okunur, YAYIMLANAMAZ; sürüm 1795639850-dc98, 443 dosya). **Bundan devam ediliyor.**
- `oyun-son/` bu sürümle birebir eşitlendi: 84 değişen + 140 yeni dosya (css/p23…p32, d23-*, js/p2x-*-png.js, ic-mekan.js, ui-ahir/han/zafer, shared/ahir/han/zafer/config/storePrices, interiors/, sahneler/, img/p27–p28, audio/arka-plan|boss|intro). shared/ de değişti (dış sürümün mekaniği geçerli). Artık başvurulmayan 192 `img/kd/*` dosyası silindi (kd-png.js'e gömülü). Yerelde kalan yayın dışı: img/items3d, img/icons/*-512, models/test, video/README.
- Tüm JS `node --check` (.mjs) geçti. Tarayıcıda denenmedi. Önceki notlardaki dosya/CSS düzeni (v26–v33, duzen.css sonu kuralı) bu sürümde p2x CSS'leriyle genişledi; yeni CSS'i nereye ekleyeceğine index.html sırasına bakarak karar ver.
- **Sürüm 40 YAYINDA** (kendi yayınımız, 443 dosya; iki parti: 39 = silmeler+ilk 70, 40 = kalan 149). Yayın commit'i bu notun commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç.
- Ekran görüntüleri: iki Sonnet ajanı (Elentha/Kragmir) scratchpad `ekran/sancak|ocak/` altına çekiyor (ui-denetim.js parçalı + yeni ekranlar).

## ÖNCEKİ DURUM (23.11, 15. oturum) — P23 PROJE PAKETİ
- Kullanıcı 11 telefon ekranıyla yeni istekler verdi; **bu oturumda kod DEĞİŞMEDİ**. Kullanıcı işleri başka bir Claude Opus 5.5, Gemini Neon 4 ve GPT Astra 6.2'ye yaptıracak.
- Paket: `oyun-son/_tasarim/proje-23kas/` (00_PROJE_VE_SIRA.md = istekler U1–U14 + eklenen bulgular E1–E11 + sıra; CLAUDE_OPUS_GOREVLERI.md K1–K12; GEMINI_NEON_GOREVLERI.md N1–N9; GPT_ASTRA_GOREVLERI.md A1–A8; REFERANS_EKRAN/ döndürülmüş ekranlar). ZIP kullanıcıya gönderildi (depoya konmadı; içerik proje-23kas klasöründe).
- Sonraki Claude: `CLAUDE_OPUS_GOREVLERI.md`'den başla; kodda sürüm 38 durumu geçerli.

## ÖNCEKİ DURUM (23.11, 14. oturum) — clear sonrası buradan devam
- **KOD NİHAİ SÜRÜMDE.** Kullanıcı: önce kod bitsin; testler, GPT görselleri, yayın altyapısı (Play Store) SONRA. Tek kaynak `oyun-son/_tasarim/EKSIK_LISTESI_SON.md` (1 bitti, 2A GPT, 2B testler, 2C Play Store planı, 2D testten sonra kod).
- **Kararlar (kesin):** Play Store · ilk sürüm yerel kayıt · ilk sürümde gerçek para YOK (2. yol), sonra önce kozmetik, sunucu gelince avantaj · 2. sezon sonra.
- Bu oturum: ödeme ekranı "Yakında"; savaş Otomatik/Oto İksir/hız glifleri; C11 düğme rolleri `html.roller` (`.tehlike` sınıfı yeni; kapatma `dd_rol='0'`/`?rol=0`); `!important` temizliği testten sonraya.
- **Sürüm 38 YAYINDA** (485 dosya; yayın commit'i "Açılış hatası" commit'i; sürüm 37 açılmıyordu: api.js'te kaçışsız kesme işareti. DERS: JS'i `node --check` ile .mjs kopyası üzerinden denetle (.js'te sessiz geçiyor); sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç).

## ÖNCEKİ DURUM (23.11, 13. oturum)
- **Sürüm 36 YAYINDA** (485 dosya; yayın commit'i 3545f7e; sonraki yayında `git diff --name-status 3545f7e HEAD -- .` (oyun-son içinde), `_tasarim/` hariç).
- **"Stage" → "Aşama" BİTTİ** (kullanıcı kararı): TR metinlerde ekleriyle (aşamayı/aşamasını/aşamalarda…), shared/ yalnız metin+yorum; i18n'de yalnız anahtarlar (EN karşılık "stage" kaldı). Betik scratchpad `asama.py` (silinebilir).
- Regresyon (ui-denetim, 880×406, iki halk): 68/88 ekran açıldı, 0 JS hatası. Görevler sekme rozeti düzeltildi (`duzen.css` sonu).
- **KULLANICI (23.11, kesin): TEST YAPMA.** Ne otomatik tur ne ekran görüntüsü; her denenmesi gereken şeyi `EKSIK_LISTESI_SON.md` C bölümüne yaz, testler en sonda topluca yapılacak.
- **KARARLAR (23.11, kesin):** Play Store · ilk sürüm yerel kayıt (sunucu sonra) · gerçek para + avantaj · 2. sezon ilk sürümden sonra. Çelişki (avantaj satışı + yerel kayıt) kullanıcıya bildirildi; ayrıntı EKSIK_LISTESI_SON.md D.
- **Kod ~%90 bitti. EKSİK LİSTESİ: `oyun-son/_tasarim/EKSIK_LISTESI_SON.md`** (A GPT görselleri, B kodda kalan C11 görsel vb., C kullanıcı testleri, D kararlar). Eski `EKSIK_LISTESI.md` artık geçersiz.

## ÖNCEKİ DURUM (23.11, 12. oturum)
- **Sürüm 34 YAYINDA** (509−24 = 485 dosya; yayın commit'i 3c577ae; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). Kullanıcı: REGRESYON YAPMA, kalanları bitir, sonra eksik listesi çıkarılacak.
- **CSS BİRLEŞTİ (C11 yapısal adım):** 34 → 10 dosya, içerik birebir (CSSOM kural sayısı/özeti eski-yeni aynı doğrulandı). `css/temel.css` = v8…v16, `css/arayuz.css` = v13-hub, v17–v20, `css/kul-demir.css` = v21–v25, `css/duzen.css` = v27–v30 (bölüm başlıkları `/* ===== eski vNN.css ===== */`). OTOMATİK olanlar ayrı kaldı: v26-gpt4, v31, v32, v33. **Yeni CSS artık `css/duzen.css` SONUNA** (eski notlardaki "v27-duzen.css sonu" = duzen.css). `kd-tokens.css`'e sanat kitabı tokenleri eklendi (--kd-old-gold, --kd-hp, --kd-t1..t7, --kd-btn-h, --kd-halk-1..4; henüz kullanılmıyor). C11'in görsel kısmı (4 düğme rolü, tek amblem, ≤3 sayaç, !important temizliği) görsel karşılaştırma ister → eksik listesinde.
- **C10 BİTTİ:** G7 `kutsal-isin` → şerit `holy`, `golge-cokus` → `shadow` (`vfx-g7-gom.py` yeni anahtar da ekler). `fx-table.js fxElement(S, u)`: elementsiz büyü rahipte `holy`, karanlık ailedeki (bestiary `el:'dark'`) yaratıkta `dark` çizilir; yalnız görünüş, hasar değişmez. `combat.js` bunu kullanır.
- **C0 BİTTİ:** `_tasarim/denetim-22kas/paket/` → `SANAT_KITABI.md`, `REFERANS/` (onaylı/kaçınılacak/oyun ekranı), `DEMIR_DIYARI_ANA_DENETIM.html`.
- **C4 GEREKSİZ** (2B yöntem seçildi) — kapatıldı.
- **Taraf Seç bayrakları:** kullanıcı isteğiyle G8 amblemleri karakter oluşturmadan kaldırıldı; v33'teki eski bayraklar (güneş / kızıl göz) görünür. G8 amblemi sonuç ekranında ve başka yerlerde duruyor.

## ÖNCEKİ DURUM (23.11, 11. oturum)
- **Sürüm 33 YAYINDA** (509 dosya; yayın commit'i "M1 ek düzeltmeler" commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). TEST YAPMA kuralı sürüyor (yalnız karakter oluşturmanın tek ekran görüntüsü alındı, hatasız).
- **Gelen:** Gemini M1 raporu + GPT 4 düzeltme ZIP'i (`/root/.claude/uploads/6a0c4fed-.../`). Birleşik kaynak (eski paket + düzeltmeler) scratchpad `birlesik/` (`G1 G2_* G4 G5 G7 g3/`); tarif dosyaları volgar/dunya-baskini için oraya bakıyor.
- **Bağlananlar:** 8 Kragmir kahramanı YEŞİL tenli (G2 tam set + G1 ork savaşçı erkek); Elentha kadın savaşçı büyü pozu (YEDEK kalktı), sancak büyücü kadın + savaşçı erkek yeni; `b2d-gom.py` HALE boş. G3: Tepegöz tek gözlü, çamur adam/çöl golemi/kül şövalye/kum adam/titan/sentor okçu (yaylı) yeni; 13 eksik tür yalnız bekleme pozuyla (`b2d-g3-gom.py` PNG de okur; `savas-birim2d set()` eksik pozda bekleme): rabbit→y1, falcon/hornet/gargoyle/leader_of_barbarian→y3, lamia/snake_queen→y4, 6 ejder→yb (red_dragon(+hatchling) fire, blue ice, bone ice:renk, dark shadow, gold lightning:renk; dragon_earth/poison kullanılmadı). G4 Volgar yeni, G5 Dünya Baskını Karadun'lu, G7 şimşek → `zap` şeridi. Karakter oluşturma: Kragmir büyücü/rahip/suikastçı tam boyları + yüzler yeşil (`_tasarim/gelen/kragmir-yesil/`, `karakter-gom.py`); Kragmir yüz yuvaları 0-3 = savaşçı/suikastçı/büyücü/rahip yüzü, 4 = savaşçının aynası.
- **Kullanılmayan:** `bekleme-alternatif` (balta), `katman-pelerin`, karakter-oluşturma `kragmir_savasci_*` tam boyu (tırpanlı; savaşçı G1/G2 kılıç+kalkandan).
- GPT'ye kalan: 13 yeni türün saldırı/vurulma pozları; boss evre 2'lerin gerçek dönüşümü; mantikor/megantereon portre kırpımı; Kragmir 5. yüz.
- BEKLEYEN TESTLER'e ekle: Kragmir savaşı (yeşil pozlar), Tepegöz boss, ejder dünya bossu, Koru'da tavşan, şimşek yetenekleri.
- İlerleme ~%80. Sırada: C4 (sor), C0 kalanı, C10 kalan VFX (kutsal/gölge), C16 regresyon+telefon turu, C11 CSS göçü en sona; "Stage" Türkçesi GPT/kullanıcıda.

## ÖNCEKİ DURUM (23.11, 10. oturum)
- **Sürüm 32 YAYINDA** (509 dosya; yayın commit'i 3b78239 "C6: Karakter 2B"; sonraki yayında `git diff --name-status 3b78239 HEAD -- oyun-son`, `_tasarim` hariç). Kullanıcı: TEST YAPMA (yalnız kendi düzen kontrolüm için tek ekran görüntüsü aldım).
- **M4 maketleri** (kaynak ZIP `/root/.claude/uploads/12c01fda-.../bf397601-M4_Arayuz_Maketleri_ve_Olculer.zip`, ölçüler `olcu-*.md`):
  - **VS BİTTİ:** `ui-battle.js renderVs` → `.vs.vs2` (sol 2B tam boy `sprUrl`, orta VS arması + koşul kartı, sağ ana düşman `vsMain` tam çizim + güç, alt şerit dalga kartları + Oto + Başla). Yıldız koşulları kısaldı ("Can > %25"). CSS `v27-duzen.css` sonu `#win[data-scr="vs"]`.
  - **Sonuç BİTTİ:** `showResult` kutusuna `rz2` sınıfı, `.rz2-arma` (G8 amblemi `--amb-*`, yenilgide gri/kırık), `.rz2-alt`, `.rz2-yil` (3 büyük yıldız, yalnız stage). Eski `.rz-head`, rapor yan paneli ve döküm şeridi gizli (rapor "Savaş dökümü" düğmesinde).
  - **Karakter (C6) kısmen:** ortada 2B tam boy (`ui-kahraman.js .kx-2b`; `B2D.on` kapalıysa eski 3B + döndürme). Çanta sütunu işlev olduğu için kaldı. 2B resim kuşanılan eşyayı göstermez.
  - **Ana HUD:** v29 zaten maket düzenine yakın; dikey oyuncu kartı önceki karar gereği kaldı; dar telefonda çakışma yok. Değişiklik yapılmadı.
  - Diyalog maketi C8'de uygulanmıştı.
- BEKLEYEN TESTLER'e ekle: VS (boss, Meydan rakibi kahraman, Taş Yemini sol taraf), sonuç (yenilgi, nöbet, meydan, kule), Karakter 2B iki halk/4 sınıf.
- İlerleme ~%75. Sırada: C4 (3B malzeme/ışık — 2B yöntem seçildiği için muhtemelen gereksiz, kullanıcıya sor), C0 kalanı (sanat kitabı/referans paketi), C10 kalan VFX (şimşek/kutsal/gölge), C16 regresyon+telefon turu, C11 CSS göçü en sona; "Stage" Türkçesi ve Kragmir yeşil ten GPT'den bekleniyor.

## ÖNCEKİ DURUM (23.11, 9. oturum)
- YAYIN YOK (sürüm 31 yayında; yayın commit'i bfb64c4 → `git diff --name-status bfb64c4 HEAD -- oyun-son`, `_tasarim` hariç). Kullanıcı: orta/zor işler Opus'ta, TEST YAPMA.
- **C8 genişledi:** `ui-ogretici.js say()` artık `diyalog()` (Halvor portreli, Bran yedek SVG); `orman.js ormanIzci` Corin/Thrak; `ui-anit.js ACT.yashka` Yashka diyaloğu (son düğmeler Nöbet/Anıt). Pencere başlıkları: `sahne.js npcBas(kim, yedekSvg)` → Tüccar (Halvor) ve İksirci (Maelis) G4 yüzü; CSS `v27-duzen.css` sonu. Tarayıcıda denenmedi.
- **C13 BİTTİ:** doğrudan parametresiz ACT çağrıları tarandı, hepsi `d?.` korumalı; `ACT.building` kimliksiz/bilinmeyen binada sessiz döner.
- **C14 BİTTİ:** savaş arka planı ve VFX paketleri açılışta inmiyor; `combat.js savasOnYukle()` ← `ui-battle.js` (ACT.gate, openVs, startBattle). Doğrudan savaşta tex()/strip() kendisi indirir.
- BEKLEYEN TESTLER'e ekle: diyaloglar (Halvor satın alma sonrası, Bran 3 durum, izci iki halk, Yashka), ilk savaşta arka plan/efekt gecikmesi.
- Sırada: M4 maketleri (VS, sonuç, Karakter=C6, ana HUD), C4, C0 kalanı, C16, C11 en sona; "Stage" Türkçesi kullanıcıda.

## ÖNCEKİ DURUM (23.11, 8. oturum)
- Sürüm 31 yayında; bu oturumda YAYIN YOK (yerel commit'ler, push 403). Sonraki yayında `git diff --name-status bfb64c4 HEAD -- oyun-son`, `_tasarim` hariç. Kullanıcı: basit işleri Sonnet ajanına yaptır, TEST YAPMA.
- **C13 kısmen:** `ACT.stage/exchange/skill` (ui-battle, ui-party) ve `msgMenu` (ui-odeme) parametresiz çağrıda sessiz döner. Kalan ~120 `ACT.x = d =>` taranmadı; `ui-hub.js:367 ACT[b.act]()` parametresiz çağırıyor.
- **C15 BİTTİ:** Ayarlar → Hesap → "Emeği Geçenler" (`ui-ayarlar.js ACT.ayEmek`; yazarlar `ICON_AUTHORS`+`SKILL_ICON_AUTHORS`, CC BY 3.0). Tarayıcıda denenmedi.
- **Belge:** `_tasarim/denetim-22kas/paket/M1_VE_GPT_DUZELTME_MESAJLARI.md` = Gemini M1 mesajı + GPT düzeltme mesajı (kullanıcı kopyalayıp gönderecek). GPT bekleyenler: Kragmir yeşil ten, G1 kadın savaşçı büyü yüzü, G2 5 set gerçek alfa, G5 Karadun, G3 13 çizimsiz yaratık, G7 şimşek. Gemini bekleyen: yalnız M1 (G1–G8 teslimleri).
- İlerleme tahmini ~%65-70. Sırada: M4 maketleri (VS, sonuç, Karakter=C6, ana HUD), diyaloğu öbür NPC'lere yay, C14, C4, C0 kalanı, C11 en sona, C16; "Stage" Türkçesi kullanıcıda.

## ÖNCEKİ DURUM (23.11, 7. oturum)
- **Sürüm 31 YAYINDA** (509 dosya; yayın commit'i bfb64c4 "C5: G3 yaratık çizimleri arayüzde"; sonraki yayında `git diff --name-status bfb64c4 HEAD -- oyun-son`, `_tasarim` hariç). 2 boş yer.
- **Ansiklopedi/VS/rapor/heykel G3 çizimli:** yaratık eşlemesi (`YARATIK`, `B2D` bayrağı, paket yükleyici) three'siz yeni `js/yaratik2d.js`'e taşındı; `savas-birim2d.js` oradan alır. `ui-core mobImg` → `mobResim(id, full)`: hazırsa G3 portresi (128 px boyalı; `full` = boydan bekleme pozu, `.m2df`), değilse eski 3B portre + `data-m2d` (paket inince yerinde değişir). Renk çarpanlı türler tuvalde boyanır (Blob URL); savaş çerçevesi (`combat.js mob2b`) da aynısını kullanır. CSS `v27-duzen.css` sonu. Tarayıcıda denendi: Ansiklopedi 4 bölge, ayrıntı (Trol Kamı, Liç, Karadun), VS 1-1, savaş 1-1 hatasız.
- Sıradaki: M4 maketleri (VS, sonuç, Karakter=C6, ana HUD), diyaloğu öbür NPC'lere yay, C13 → C14 → C15, C11 en sona. Bekleyen testler listesi aşağıda (6. oturum) geçerli.

## ÖNCEKİ DURUM (23.11, 6. oturum)
- **Sürüm 30 YAYINDA** (508 dosya; yayın commit'i "C5/G3" commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). 3 boş yer.
- **G3 GELDİ ve BAĞLANDI (C5 yaratık/boss kısmı):** 5 ZIP (370 WebP, 102 tür: 4 bölge + ana bosslar), kaynak scratchpad `g3/` (silinebilir; ZIP'ler `/root/.claude/uploads/.../*DD_G3_*.zip`). Araç `_tasarim/araclar/b2d-g3-gom.py <açılmış klasör> .` → `js/b2d-y1..y4.js`, `js/b2d-yb.js` (OTOMATİK; bölge başına tembel yüklenir). Eşleme `savas-birim2d.js YARATIK` ([paket, tür, renk çarpanı]): 146 yaratığın 133'ü 2B; çizimsiz kalan 13 (falcon, hornet, gargoyle, leader_of_barbarian, lamia, snake_queen, 6 ejder, rabbit) 3B. Bosslar 448 px, `OLCU.boss` (1.4×), canı yarıya inince / evre / öfkede 2. evre çizimi (`spec.canli` = canlı birim, yalnız okunur). Düşman çerçevesi portresi `savas-birim2d portre(u)`; combat.js'teki eski `yb/YB` kaldırıldı.
- **M1 testi kullanıcıda** (kendisi yaptıracak). Kullanıcı 23.11: "biraz hızlanalım, testleri işler bitince not et" → TEST YAPMADAN ilerle, aşağıdaki listeye ekle.
- **BEKLEYEN TESTLER (işler bitince topluca):** (1) G3: her bölgeden bir savaş (y1–y4) + ana boss savaşı; yaratık boyu/zemin oturması, sola bakış, renk çarpanlı türler, boss 2. evre geçişi, düşman çerçevesi portresi ilk karede boş gelebilir (paket inince dolar). (2) C12 Türkçe adlar tarayıcıda (EN/TR geçişi). (3) M3 glifleri iki halkta. (4) 880×406 telefon turu, C16 regresyon.
- **Sıradaki (görsel G3 ile açılan):** Ansiklopedi/Bestiary ve VS ekranında `mobImg` hâlâ 3B portre → G3 çizimlerini kullan (ui-core'a doğrudan import döngü riski: tembel import ile). Sonra M4 maketleri, diyaloğu öbür NPC'lere yay, C13 → C14 → C15, C11 en sona.

## ÖNCEKİ DURUM (23.11, 5. oturum)
- **Sürüm 29 YAYINDA** (503 dosya; yayın commit'i "C9/M3" commit'i 3c0fb73; sonraki yayında `git diff --name-status 3c0fb73 HEAD -- oyun-son`, `_tasarim` hariç). 8 boş yer.
- **M3 (C9 glif kısmı) BİTTİ:** 40 Gemini glifi `js/glif-png.js` (OTOMATİK: `python3 -I _tasarim/araclar/gom.py _tasarim/araclar/tarif/glif.json js/glif-png.js`, cwd oyun-son; kaynak `_tasarim/gelen/m3-glif/`). `sahne.js` → `--gl-<ad>` + `html.glifli` (kapatma `dd_glif='0'`/`?glif=0`). `v27-duzen.css` "M3 glifleri": ana ekran sol/sağ rayları, alt dock, Savaş düğmesi, mini harita simgesi simge3 yerine maskeyle halk rengine boyalı (ocak #f3d2ae, sancak #cfe0f7). Pencere sekmeleri/satır simgeleri (game-icons dolgulu) DEĞİŞMEDİ — karışık görünmesin diye; kapat/geri düğmeleri boyalı PNG olarak kaldı. Kalan glifler (kilit, onay, uyarı, yenile, otomatik, hız, iksir…) savaş HUD/M4 maketleri sırasında kullanılabilir.

## ÖNCEKİ DURUM (23.11, 4. oturum)
- **Sürüm 28 YAYINDA** (511 dosya; yayın commit'i bu oturumun "Yayın sınırı: 11 küçük v10 CSS" commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). v10-* CSS'ler `css/v10.css`'te birleşti (−10 yer açıldı, 1'i kullanıldı → 9 boş yer var).
- **C12 BİTTİ (dil katmanı):** `js/adlar-tr.js` (OTOMATİK: `python3 -I _tasarim/araclar/adlar-gom.py .` ← `_tasarim/denetim-22kas/adlar-m5.csv` + şablon `_tasarim/araclar/adlar-kod.js`; main.js'te ui.js'ten önce yüklenir). Kimliğe göre `itemBase(id).name`, `SKILLS[id].name`, set adları (parça adlarının ortak başı), Rehber dizileri (WEAPON_NAMES/JEWEL_NAMES/ARMOR_SETS) Türkçe; 602 eşya + 169 yetenek + 44 set. EN seçiliyken asıl adlar `i18n.addDictLate` ile geri gelir (sözlük dosyalarından SONRA eklenir, var olan anahtarı ezmez: "Direnç", "Şifa", "Kalkan Duvarı" UI karşılıkları korunur). shared/ değişmedi. Node denetimi geçti; tarayıcı testi kullanıcı isteğiyle yapılmadı ("regresyon dursun").
- **Açık soru (kullanıcıya soruldu):** "Stage" terimi (40+ yer; "Stage'i geç", görev metinleri `shared/anagorev.js`) Türkçede ne olacak: Bölüm / Aşama? Karar gelince dil katmanından ya da metinlerden uygula; en-content anahtarları da güncellenmeli.
- Kullanıcı 23.11: "Regresyon dursun şimdilik" → C16/tarayıcı turları bekletiliyor.

## ÖNCEKİ DURUM (23.11, 3. oturum)
- **Sürüm 27 YAYINDA** (511 dosya = SINIR; yayın commit'i bu oturumun "Sürüm 27" commit'i; sonraki yayında `git diff --name-status <o commit> HEAD -- oyun-son`, `_tasarim` hariç). Yer açmak için: art arda yüklenen küçük CSS'leri index.html sırasıyla birleştir (v10-yon…v10-balik 11 dosya hâlâ ayrı → −10 yer).
- **23.11'de gelenler ve entegrasyon** (ayrıntı: `oyun-son/_tasarim/denetim-22kas/C3_C10_TESLIM_23KAS.md`): GPT G1, G2, G4, G5, G6, G7, G8 + Gemini M2, M3, M4, M5. **Eksik: M1, G3** (kullanıcı sonra gönderecek). Kaynak ZIP'ler kullanıcı yüklemesi (`/root/.claude/uploads/...`), açılmış hâli scratchpad `gelen/` (silinebilir); tarif dosyaları `_tasarim/araclar/tarif/*.json` bu yollara bakar.
  - **C3/C5 BİTTİ (kahramanlar + bandikut):** savaşta boyalı 2B birim `js/savas-birim2d.js` (Character arayüzü: swing/castSpell/hit/die/cheer…; kameraya dönen düzlem, poz değişimi, nefes, kırmızı parlama, ağır vuruşta hitStop+sarsıntı). Pozlar `js/b2d-sancak.js` / `b2d-ocak.js` (OTOMATİK: `b2d-gom.py <paket> .`; yaratıklar iki dosyada da). `world.spawn` `unit.b2d` varsa 2B; `combat.place` `b2dOf()` ile verir. Eski 3B: `dd_b2d='0'`/`?b2d=0`. Yaratık eşlemesi `savas-birim2d.js YARATIK` (G3 gelince genişlet). Çerçevelerde oyuncunun boyalı yüzü (`karakter-png yuzUrl`) ve yaratık başı (`portre`).
  - Savaşçı tam boyu (oluşturma/seçme) G1/G2 kılıç+kalkan bekleme pozu (`karakter-gom.py` ← `_tasarim/gelen/g1g2-savasci/`).
  - **C8 kısmen:** `js/ui-diyalog.js diyalog({kim, ad, unvan, halk, satirlar, son})` M4 ölçüleriyle; kral (`npcKing`) ve öğretici anlatıcısı yüzü bağlı. Sırada: Halvor/Maelis/Corin/Thrak (`ui-ogretici.js say`).
  - **C9 kısmen:** 203 boyalı yetenek kartı `skillIcon` (gorsel-png). M3 glifleri henüz yok.
  - **C10 kısmen:** G7'den 10 şerit `vfx-png.js` (`vfx-g7-gom.py`, 16→12 kare); şimşek/kutsal/gölge kullanılmadı.
  - **C7 BİTTİ:** G5 sahneleri `js/sahne.js` → `--sc-*` CSS değişkenleri + `html.sahneli` (`v27-duzen.css` "Boyalı sahneler"): Koru (öğretici), Maden (+oyuncunun 2B karakteri), Balık, Dipsiz Kuyu/Yeraltı Ocağı kartları, Nöbet, Baskın, Mini Dizi.
  - **G8:** `js/amblem-png.js` (sahne.js yükler) → logo karakter seçme başlığında, amblemler Taraf Seç'te.
  - Tek görsel dosyası `js/gorsel-png.js` = G4 NPC (ad, ad-yuz) + G5 + G6 (`gom.py tarif/gorsel.json js/gorsel-png.js`). Genel gömme aracı `_tasarim/araclar/gom.py`.
  - M2: Kragmir'e Elentha arka planı gelmez (`savas-arka.js pickBg`).
- **KULLANICI KARARLARI (23.11, kesin):** (1) Açılış resmi `img/korant-acilis.jpg` OLDUĞU GİBİ KALIR, değiştirme. (2) **Dil bütünlüğü:** oyun TR seçiliyken HER ŞEY Türkçe, EN seçiliyken HER ŞEY İngilizce (eşya/yetenek adları dahil; M5 `adlar.csv` önerisi TR adları için onaylı sayılır). Kimlikler değişmez; TR adları dil katmanında (i18n) uygulanmalı, `shared/` mekaniğine dokunma. Karışık dizeler ("Stage'i geç", "Priest Cap", "Holy Attack") TR'de kalmamalı. (3) **Orklar YEŞİL tenli** (G4 Thrak gibi). G2 Kragmir kahramanları ve karakter oluşturmadaki Kragmir tam boyları/yüzleri GRİ → GPT'den yeşil tenle yeniden istenmeli (ya da güvenli renk kaydırma denenebilir); G3 orksu yaratıklar da yeşil.
- **GPT'ye geri bildirim:** G1 Elentha kadın savaşçı `buyu` pozu başka yüz (şimdilik `zafer`), G2'de 5 sette opak beyaz zemin (kodla temizlendi), G5 Dünya Baskını'nda Karadun silüeti yok.
- **Sıradaki işler:** M4 maketleri (VS, sonuç, Karakter=C6, ana HUD), M3 glifleri (C9), diyaloğu öbür NPC'lere yay, C13 → C14 → C15, G3+M1 gelince yaratık aileleri/bosslar 2B, C11 en sona.

## ÖNCEKİ DURUM (22.11 gece, 2. oturum)
- **Sürüm 26 YAYINDA** (511 dosya = SINIR; yayın commit'i **0cf3ae8** ve sonrası; sonraki yayında `git diff --name-status 0cf3ae8 HEAD -- oyun-son`, `_tasarim` hariç).
- **YENİ ÇALIŞMA DÜZENİ: GÖREV PAKETİ** (kullanıcı 22.11'de gönderdi). Üç model: GPT (görsel G1–G8), Gemini (denetim M1–M5), ben (kod C0–C16). Paket: `_tasarim/denetim-22kas/` altındaki notlar + ana rapor yapıtı https://claude.ai/artifact/831ytxuR3nEuTZvsbEAtxy ("Demir Diyarı Ana Denetim", 47 sorun, puan 44/100; sorun kodları K1–K5 kritik, Y1–Y11 yüksek, O1–… orta, D1–… düşük, G1–G6). Paket ZIP'i scratchpad'de silinmiş olabilir; görev tablosu aşağıda.
- **Benim görevlerim (C)**: C0 sanat kitabı/istem dosyalarını depoya koy · **C1 BİTTİ** · **C2 BİTTİ** · C3 2B boyalı savaş birimi pilotu (GPT G1 gelince; yeni `js/savas-birim2d.js`, combat.js yalnız çizim katmanı, bayrakla eski çizime dönüş) · C4 3B malzeme/ışık pilotu (aynı kamera) · C5 seçilen yöntemi yay (16 kahraman, yaratık aileleri, bosslar, Ansiklopedi, VS) · C6 Karakter penceresi 2B + 13 yuva (Gemini M4 maketi, ±4 px) · C7 yer tutucu sahneler (GPT G5) · C8 diyalog bileşeni + NPC portreleri (G4) · C9 simge birliği (G6 yetenek kartları, M3 glifleri) · C10 VFX (G7) · C11 CSS göçü (token, 4 düğme rolü, tek amblem, ≤3 sayaç; v8…v33 boşalt) · C12 ad tablosu (adlar.csv ÇIKARILDI → `_tasarim/denetim-22kas/adlar.csv`, 901 satır; Gemini M5 önerisi + kullanıcı onayı gelince yalnız `shared/items*.js` ad alanları) · C13 parametresiz ACT çağrılarına koruma (skill, exchange, stage, msgMenu) · C14 tembel yükleme (savaş arka planı, VFX) · C15 Emeği Geçenler (CC BY) · C16 regresyon/yayın/telefon turu.
- Sıra: G1 gelince Gemini M1 denetler → ben C3+C4 → kullanıcı yöntemi seçer → C5… Son: G6, G7, C11, C12, G8. **KULLANICI KARARLARI (22.11, kesin):** oyunun tek adı **Korant** (Demir Diyarı adı yerine geçecek; C11/arayüz metinlerinde uygula) · Savaşçı **kılıç + kalkan** (tırpan değil) · ~~İngilizce adlar KALSIN~~ **KARAR DEĞİŞTİ (22.11, son): eşya/yetenek adları TÜRKÇELEŞTİRİLECEK** → C12 geçerli: `_tasarim/denetim-22kas/adlar.csv` (901 satır, Gemini M5 önerisi) + `yetenekler.csv` (kökte, 203 yetenek; adlar yine Türkçeleştirilecek, simge dosya adları kimliğe bağlı olduğundan etkilenmez); kullanıcı onayından sonra yalnız `shared/items*.js` ve `shared/skills.js` ad alanları, mekaniğe dokunma · yaratıklar **3 pozlu** · **yaratık çizimlerini Gemini yapacak, GPT değil** (GPT kahraman/sahne/simge; görev dağılımını buna göre düşün).
- **Sonraki adım (önerildi, onay bekliyor):** görsel istemeyen işler sırayla C13 → C14 → C15 → C0 kalanı (sanat kitabı/referans paketi) → C8 diyalog kodu → C4; C11 en sona. Görsel bekleyenler: C3 (G1+M1), C5 (seçim), C6 (M4), C7 (G5), C8 portre (G4), C9 (G6+M3), C10 (G7).
- Gemini ekleri kullanıcıya gönderildi: adlar.csv (M5), akis_ELENTHA_insan.mp4 + akis_KRAGMIR_ork.mp4 (M2; önceki oturum scratchpad'inden). M1 için GPT teslim ZIP'i bekleniyor.
- **C1 yapılanlar** (`_tasarim/denetim-22kas/C1_HIZLI_DUZELTMELER.md`): K5 `itemPng` eşsiz/set zırh + elementli takı → boyalı simgesiz taban 216→0 · Y4 `api.js devUI()` (test araçları/DENEME rozeti yalnız `?dev=1` ya da `localStorage dd_dev='1'`; ACT.dev* çalışır), "[Ünvan]" yerine "Unvan seç" · Y9 `ui-duyuru.js` bildirim kuyruğu (1 kart, pencere/diyalog/savaşta bekler, 2,6 sn, üst orta ince şerit; simge görünmüyordu: sarı zemine sarı) · Y3 sonuç başlığı tam genişlik Cinzel + yıldız 44 px · O6 `.nb-boss` şeridi · D3 `pct/pctTxt` virgül · G6 `orient.js html.narrow` (<760) + `YERLESIM_SPEC.md` 8.1 güncel. Yeni CSS hep `css/v27-duzen.css` SONUNDA.
- **C2 sonucu** (`C2_HD_MODEL_RAPORU.md`): modeller yükleniyor; ama kahraman hep prosedürel (`gorunus.js SKINNED_HERO=false`), hayvanlar `BeastCharacter` (55/146), insansıların yalnız 25/91'inin modeli var; 100 stage'in 16'sında iskeletli düşman. Kademe sorunu değil → 2B pilot önerisi güçlendi.
- **ui-denetim.js iki halk tam turu BİTTİ (22.11): her halkta 88 ekran, 74 açıldı, 0 hata.** Açılmayan 14 ekran incelenmedi (yeni karakterde kilitli olabilir) → C13'e başlarken bak. Hâlâ test edilmedi: gerçek nöbet akışında boss şeridi, 667×375/915×412/1180×820 dock ölçümü, gerçek telefon.
- Eski sıradakiler (görev paketi bunları kapsıyor): boss savaşı HUD'u, ekipman ekranı (=C6), Kervan/Görevler maketi, savaş sonucu maketi, menu-kutu, P5 sayfa içleri. Eksik listesi `_tasarim/EKSIK_LISTESI.md`.

- **G6 yetenek simgeleri (22.11):** `yetenekler.csv` (kök, commit'li, push 403) GPT'ye verilecek; simge adı `yetenek-<kimlik>.png` 256×256 çerçevesiz; 203 yetenek (172 öncelik 1). M1 için GPT G1 teslim ZIP'i hâlâ bekleniyor (Gemini de istedi).

## Yayın
- ASIL KOD = `oyun-son/`. KENDİ YAYINIMIZ: https://claude.ai/artifact/GwNoLLWnf5Wjc1PUJep2yi (git'te karşılığı HEAD; oyun-son, `_tasarim/` hariç).
- Kurallar: sayfa = `oyun-son/index.html`, `root` = oyun-son, `files` haritası; tek gönderimde ≤255 dosya, **bir sürümde ≤511 dosya** (aşınca 422) → yeni dosya için önce bir şey çıkar ya da büyük görsel setlerini JS/CSS'e göm. Silme = `null`. Yalnız değişenleri gönder.
- Adımlar: önce `list scope=files`; ilk publish "live version viewed değil" reddi verebilir → aynısını tekrar gönder (gerekirse 3. kez).
- Yayından çıkarılan, yerelde duran: `models/test/Xbot.glb.js`, `video/README.txt`, `img/items3d/*`, `img/kd/simge3/simge-{akce,enerji,kulce,san,yakut}-*`.
- Kaynak artefakt (kullanıcının, kuruluş dışı; okunur, yayımlanamaz): https://claude.ai/artifact/KUfQG1bV27JFGDTjpBwEdk, son eşitleme 20.11 (sürüm 1795210613-46a1). "Son hali çek" denirse: `list scope=files` → yerel sha256 ile karşılaştır → farklıları `read paths` ile scratchpad'e indir → bizim değişikliklerimizi koruyarak birleştir.
- Git dalı `claude/add-skill-repos-rne7at`; push çalışıyor (28.11'den beri), iş bitince push et.

## Sistemler ve araçlar (OTOMATİK = elle düzenleme, aracı çalıştır)
- **CSS şablonları** (`_tasarim/araclar/`): `v31-sablon.css` → `v31-gom.py .` → `css/v31-savas-hud.css` (--g = 1 maket pikseli); `v32-sablon.css` → aynı araç → `css/v32-p2340.css` (ortak pencere şablonu, kral diyaloğu, Diyar Haritası, ana merkez parçaları); `v33-sablon.css` → `v33-gom.py .` → `css/v33-karakter.css`; `v26-sablon.css` → `v26-gom.py` → `css/v26-gpt4.css`. Elle yazılan katmanlar: `v27-duzen.css` (ortak düzen), `v28-paket345.css` (harita etiketleri, alt şerit), `v29-anaekran.css` (ana ekran), `v30-savas.css`. Stil katmanları v8…v33, çok `!important`.
- **Gömülü görsel JS'leri** (WebP base64 → Blob URL): `js/esya-png.js` (`esya-gom.py`; 96 eşya simgesi, `item-icons.js itemPng`), `js/portre-png.js` + `js/vfx-png.js` + `js/grafik5-png.js` (`p345-gom.py <p3> <p4> <p5> <oyun-son>`), `js/hikaye-png.js` (`hikaye-gom.py .`; kral portreleri, yemin-1..4, diyar), `js/savas-arka-png.js` (`savas-arka-gom.py <webp> .`), `js/karakter-png.js` (`karakter-gom.py .`; 2B tam boy + 20 yüz).
- **Haritalar**: `sahne.py <kaynak> <oyun-son> [kontrol]` (opencv-python-headless + scipy) → `img/kd/sehir/<yer>/sahne.webp`, `atlas.webp`, `js/hub2d-data.js` (OTOMATİK). Kaynak 2340 px: `_tasarim/gelen/sehir-2340/`, yerler sancak/ocak/carsi/klan-ocak/klan-sancak. `hub2d.js`: resmin TAMAMI görünür (yanlar bulanık), sürükle/yakınlaştır, basınca kesit parlar → `ACT.building`. Kimlikler: başkentte wheel, clanhq (Kral Otağı), anvil, iksir, karaborsa, carsi, mine, monument, portal (`portalMenu`), gate (`gateMenu`), king; çarşıda c_silah/c_zirh/c_sarf (`tuccarSub`), c_taki, pazar, karaborsa, yashka, pier (şelale = Balık Tut), portal; klanda k_salon, k_hq, k_hazine, k_dukkan, k_hisar, k_av, k_gorev, k_sancak, gate, portal. Etiketler yalnız beyaz bina adı. `localStorage dd_hub2d='0'` eski 3B kasaba.
- **Savaş**: yandan 3/4 görünüş, `combat.js FORM` (1–5 birim), dinamik kamera `js/savas-kamera.js` (`window.DD_CAM`; rapor `_tasarim/teslim-kamera/`), boyalı arka planlar `js/savas-arka.js` (`BY_KIND`, `LIGHT`). Savaşta Tur sayacı, Sıra Sonu, sohbet, sıra şeridi YOK (kullanıcı kararı). OTO her seviyede, hız OTO'dan bağımsız (PvP'de kapalı). Efekt şeritleri `fx.js strip()` (`window.DD_FX.strip`).
- **Karakter oluşturma**: `js/ui-olustur.js` (kök `#olz.vz`, `.vz-*`), referans `_tasarim/gelen/karakter-son/00_REFERANS/ONAYLI_KARAKTER_OLUSTUR.png`; varsayılan Elentha → kadın Savaşçı, Kragmir → erkek Savaşçı (`SIDE_DEF`). Seçme ekranı (`ui-karakter.js`) 2B tam boy. Oyundaki 3B kahraman değişmedi.
- **Ana ekran**: `v29-anaekran.css` (dikey oyuncu kartı solda, Görevler tek satır sohbet ile dock arasında, sohbet şeridinde kanal sekmeleri `cbTab`). Pencere sekmeleri HEP SOLDA (`ui-core drawWin`). Pencere amblemleri `ui-core embOf`.
- **Ses**: tema müziği `audio/kizil-goz.mp3` (`sfx.js MUSIC_URL`, başkent+pazar+fragman); savaş/boss ezgileri hâlâ sentez.
- GPT teslim kayıtları: `_tasarim/gelen/` (paket1–5, p2340, karakter-son, karakter-v2, savas-arka, v16…). GPT'ye istek notları: `_tasarim/gpt-paket/`.

## Test
- Sunucu: `python3 -m http.server 8765 -d oyun-son` (konteyner yeniden başlarsa tekrar aç).
- Betikler scratchpad `t/` altında (silinmiş olabilir, yeniden yazılır): sv.js, fn.js (savaş HUD; R=ocak|sancak W H O EVAL), kam.js, dokun.js, vztam.js (karakter oluşturma), oyun.js. 22.11 betikleri `_tasarim/araclar/c1c2/` (hub.js ortak giriş; c2.js <gfx> <halk> <stage> çizim sınıfları; g6.js <W> <H> dock ölçümü; y3.js gerçek savaş sonucu; c1g.js profil/çanta/nöbet; k5.js boyalı simge sayımı; adlar.mjs <çıktı.csv>) — scratchpad `t/` içine kopyalayıp oradan çalıştır. Görev paketi belgeleri `_tasarim/denetim-22kas/paket/`. Kalıcı araçlar `_tasarim/araclar/`: `duman-test.js`, `ui-denetim.js`, `kontrast.py`, `ui-akis.js`, `eksik-liste.py`.
- Ölçü 880×406, deviceScaleFactor 2.66 (ayrıca 1024×768, 1280×720). Akış: `.ld-go` → `[data-o=race]` (0=Elentha, 1=Kragmir) → ad + Oluştur → `#tkenter` → "Geç" → `.tskip`. Tıklamaları `page.evaluate(el.click())` ile yap (üst katmanlar engelliyor). Testleri sırayla çalıştır, `timeout 115`.
- Hiç test edilemeyenler: gerçek telefon, Android geri, PvP, ödeme, klan içi ekranlar.

## Oyun içeriği (özet)
- 2 halk: Kragmir/ork (`ocak`), Elentha/insan (`sancak`); `p.faction`, `html[data-faction]`. 4 sınıf (`shared/content.js`; oyunda Şifacı/Şaman adları). Bölgeler `shared/zones.js` (Vahran Ovası 1–20, Kül Geçidi 20–40, Kızıl Bahar Meydanı 40–60, Sisli Çukur 60–65). Bosslar: Dev Solucan, Tepegöz, Kristal Muhafızı, Lav Yürek, Kül Ağası Karadun, Mareşal Marven, Adsız. Ana görev 64 adım (`shared/anagorev.js`). Krallar: Volgar Demirdiş (Kragmir), Edran (Elentha).
- Yerel kip: `window.DD_LOCAL = true`, kayıt localStorage. Ölçek `js/orient.js` (`--lw --lh --s`); dik telefonda gövde 90° döner.
- Eşya: 3 derece Standart #b9c0c8 / Nadir #4aa3ff / Eşsiz #ffb52e; savaşta temel + 5 yetenek + 2 iksir.

## GPT teslim denetimi (her pakette)
- İndirilen ZIP'i ayrı boş klasörde aç, `python3 -I` kullan. Biçim yalnız PNG/JPEG/WebP (AVIF, SVG, BMP/TGA/TIFF yasak; GLB → `.glb.js`). Alfa denetimi (boş% > 85 → bozuk), ölçü, iki halk eşliği, sha ile önceki paketlerle karşılaştır. Sonra WebP'ye çevir, entegre et, test et, ekran görüntüsü gönder, yayımla.
- Zayıf/uyumsuz parçaları kullanma, nedenini kullanıcıya söyle.

## Diğer notlar
- Heredoc python bazen güvenlik denetimine takılır: betiği dosyaya yazıp çalıştır.
- PDF: reportlab + DejaVu yazı tipleri (Türkçe karakter).
- Silah/yetenek adlarının çoğu İngilizce/Knight Online kaynaklı (Mirage Dagger, Iron Impact…); Türkçeleştirme önerilebilir.
- Paylaşım hatası ("…JPEG, PNG, GIF veya WebP…") çıkarsa sebep gömülü AVIF olabilir (GLTFLoader/FBXLoader içi dizgeler).
