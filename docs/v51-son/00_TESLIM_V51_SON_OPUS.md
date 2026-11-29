# Korant V51 — Opus son teknik görev teslimi (29.11)

Model: claude-opus-5-5 (`get_session` ile doğrulandı). Dal: `claude/add-skill-repos-rne7at`. Yayın ve üretim dalına uygulama yapılmadı.

## 1. Taban ve doğrulama
- **Taban commit `094aae8`:** önceki V51 teslimi. KORANT_V51_TESLIM_01–04of04 parçaları boş klasöre açıldı; 687/687 dosyanın SHA-256 değeri depoyla eşleşti.
- **Sonuç commit'i:** kod `8f0833d`, belgeler bu teslimin commit'i. Değişen dosyalar `DEGISEN_DOSYALAR.json` içinde: 114 dosya, 100'ü yeni, 14'ü değişti, hepsinin SHA-256 değeri var.
- **Mekanik:** `oyun-son/shared/` bu turda **değişmedi**. ORTAK_ADAY ayrı tutuldu; motor birleşimi yapılmadı. PvP/V19 çalışmasına ve GPT'nin mekanik alanına dokunulmadı.
- **Girdiler:** her ZIP ayrı klasöre açıldı. Kullanılanlar:
  - Gemini 35 özgün yaratık
  - 4 ejder REV2.1
  - Opus 2D Faz1 düzeltme paketi (39 dosya)
  - 18 müzik (OGG ve M4A)
  - 70 ortam/SFX
  - 36 NPC repliği
  - Özgün açılış MP3 arşivi

## 2. Yapılanlar

### 2.1 Yaratıklar (görev 1)
- **Paketleme aracı:** `_tasarim/araclar/v51-b2d-gom.py`. Mevcut G3 hattının kodlamasını kullanır: WebP q78, alpha_quality 85.
- **Zemin hizası:** zemin yalnız dikey kaydırmayla eski standarda oturtuldu (384 tuvalde 18 px, 448 tuvalde 21 px); 139 pozda kaydırma yapıldı. Hiçbir pozda yeniden örnekleme yok.
- **Özgün pozlar:** 35 yaratık ve 4 ejder (REV2.1), toplam 39 tür. Yeni paketler: `js/b2d-o1.js` (2 tür), `o2` (1), `o3` (9), `o4` (23), `ob` (4 ejder, 2 evre × 3 poz ve portre).
- **Eşleme:** `js/yaratik2d.js` içindeki YARATIK tablosunda bu 39 tür kendi anahtarına, renk çarpanı olmadan (0xffffff) bağlandı.
  - Eski ortak anahtarlar (kul-muhafizi, dragon_fire, yas-ruhu …) ezilmedi; başka türler onları kullanmaya devam ediyor.
  - Eski eşlemeye dönüş: `?v51y=0` ya da localStorage `dd_v51y='0'`.
- **Düzeltmeler (37/39):** yalnız ilgili anahtar/poz alanına yazıldı; paketlerin geri kalanı bayt düzeyinde aynı. Gidiş-dönüş JSON eşitliği yazmadan önce denetlendi.
  - Alfası hatalı 18 portre düzeltildi.
  - 5 kenar kırpması düzeltildi.
  - 14 eksik poz eklendi: kul-lordu ve kadim için saldırı, vurulma ve 2. evre; lamia ve snake_queen için saldırı ve vurulma.
  - P26 bağdaştırıcısı (`p26Ek`) yeni pozları veriyor.
  - Atlanan 2 dosya: `dragon_lightning` saldırı/vurulma. gold_dragon artık REV2.1 özgün pozlarını kullandığı için bu anahtarın tüketicisi kalmadı.
- **P23 önceliği:** manticore ve meganthereon için P23 portre önceliği korundu (onaylı karar). Bu iki türün y3 portre düzeltmesi yalnız P23 kapalıyken görünür.
- **Rapor:** `oyun-son/_tasarim/v51-teknik/b2d_gom_raporu.json` (her alanın eski ve yeni SHA-256 değeri, zemin kaydırmaları).

### 2.2 Ses (görev 2)
- **Hazırlama aracı:** `_tasarim/araclar/v51-ses-hazirla.py`. Çıktı `audio/v51/` altında 86 dosya, 43,6 MB.
- **Hangi dosya ne zaman iner:** müzik ve ortam sesleri yalnız çalınacakları an iner. SFX'in tek dosyası ilk dokunuştan sonra arka planda iner.

**Dosya biçimleri:**

| Tür | Çalışma zamanı biçimi |
|---|---|
| Müzik (18 parça) | Opus 32 kbps `.ogg` (kullanıcı kararı 29.11, mevcut parçalarla aynı oran) ve AAC 64 kbps `.m4a` (iOS yedeği; mevcut MP3 yedeğiyle aynı oran) |
| Ortam (22) | Teslim edildiği gibi kopyalandı, yeniden kodlanmadı; dikişsiz `AudioBuffer` döngüsü |
| SFX (48) | Tek dosya (sprite): Opus 96 kbps ve AAC 128 kbps |
| NPC (36) | Halk başına tek dosya, mono: Opus 64 kbps ve AAC 96 kbps |

- **Neden tek dosya:** yayın sürümü başına 511 dosya sınırı. 168 dosya yerine 6 dosya oldu.
- **Motor (`js/audio.js`):**
  - Dosya tamponu var; çözülmüş ses en çok 64 MB tutulur, en eski kullanılan atılır.
  - Biçim sırası: Opus çalınabiliyorsa `.ogg`, değilse `.m4a`. Biri çözülemezse öbürü denenir.
  - Müzik akışında da biçim yedeği var (öğe hata verirse sıradaki adres denenir).
  - Ortam döngüsü dosya inene kadar sentezle çalar; dosya inince 1,5 sn'de çapraz geçiş yapılır.
  - `playFile` tekil çalma sağlar (aynı kümeden yeni ses gelince önceki susar).
  - Ses kapalıyken ya da kanal kısıksa hiçbir dosya çalmaz.
  - Kapatma: `?v51ses=0` ya da `dd_v51ses='0'`; her şey eski sentez sese ve eski 4 müziğe döner.
- **Tetikleyiciler (`js/sfx.js`):**
  - Eşleme tabloları: `V51_SFX_ESLEME` (44 SFX), `V51_TEK_MUZIK` (zafer, yenilgi, seviye atlama, çağrı borusu), `V51_AMB_ESLEME` (22 ortam), `V51_MOD_MUZIK` ve `v51Muzik()` (yer, halk, savaş kipi, bölge ve zindana göre 14 müzik).
  - Yaratık saldırı, vurulma ve ölüm seslerini kahramanınkilerden ayırmak için `mob.*` / `hero.*` adları eklendi.
  - Bağlanmayan 4 ses: `sfx_ayak_*` ayak sesleri. Oyunda yürüme yok, tetikleyici bulunmuyor.
- **Müzik düzeyi:** yeni parçalar −16 LUFS. g=0,93 ile eski temanın algılanan düzeyine eşitlendi (eski: −12,5 LUFS × 0,62).
- **Açılış müziği:** `audio/intro.*` dosyalarının SHA-256 değeri değişmedi. Özgün kayıt (A01, 128 kbps) kullanıcı arşivinde duruyor. Çalışma zamanındaki dosya kullanıcının kalite kararıyla kodlanmış sürüm; bu dosyaya dokunulmadı.
- **NPC (`js/npc-ses.js`):**
  - Kişiler binalara bağlı: tüccar, demirci (Örs), han sahibi, muhafız (Kapı), klan yetkilisi. Görev veren `ACT.quests` ile bağlı.
  - Karşılama binaya ya da görev penceresine girince çalar; onay başarılı işlemden sonra çalar; veda pencere kapanınca çalar.
  - Yalnız oyun dili Türkçeyken çalar (dil bütünlüğü kararı).
  - Bekleme süreleri: karşılama 120 sn, onay 8 sn. Erişilebilirlik altyazısı replik metnini gösterir.
  - Kapatma: `dd_npcses='0'`.
- **Yeni ortamlar:** karaborsa, balık ve taht (Kral Otağı ile kral diyaloğu) için `ui-ses.js` bağlamları eklendi.
- **Savaş kipi:** müzik seçimi için `combat.js` ve `ui-battle.js`'e birer satır eklendi (`DD_SAVAS`, `DD_SAVAS_BOLGE`). Yalnız sesi etkiler.

## 3. Testler (gerçek koşular; ham kayıtlar `docs/v51-son/test/`)

| Test | Komut | Sonuç |
|---|---|---|
| Yaratık bağlama | `node --experimental-default-type=module test/birim/v51_yaratik.mjs oyun-son` | 420 geçti, 0 kaldı (144 YARATIK kaydı; bestiary'deki 143 türün hepsinin 2B çizimi var) |
| Ses bağlama | `… test/birim/v51_ses.mjs oyun-son` | 300 geçti, 0 kaldı (ffprobe ile codec ve bit hızı; `?v51ses=0` ile Opus'suz iOS yolu ayrı süreçte denendi) |
| Dev kapısı (F-002) | `… test/birim/f002_dev_kapisi.mjs oyun-son` | PASS, 8 denetim |
| Sözdizimi | değişen 9 JS dosyası, `.mjs` kopyası üzerinden `node --check` | 9/9 temiz |
| Göreli importlar | `node --experimental-vm-modules test/statik/importlar.mjs oyun-son` | 235 modül, 0 hata |

Rastgelelik yok; testler belirlenimcidir, tohum gerekmez.

## 4. YAPILMAYANLAR (kullanıcı kararı 29.11: "5. adıma geç, diğerlerini atla")
- **Gerçek tarayıcı testi** (ses ve yaratık): `test/tarayici/v51_ses_yaratik.js` yazıldı. İlk koşu kullanıcı tarafından durduruldu, **sonuç yok**. Ses dinleme kabulü ve savaşta 2B görsel kabul yapılmadı.
- **F-004:** kalan 39 TR metin çevrilmedi; TR/EN ekran kontrolü yapılmadı.
- **F-005/F-006:** yeniden ölçülmedi.
- **F-013:** soğuk ağ ölçümü yapılmadı (SW_ENGEL / brotli karşılaştırması yok). Yeni müzik ve ortam sesleri açılışta değil, sahneye girilince iner. SFX'in tek dosyası (612 KB `.ogg`) ilk dokunuştan 1,5 sn sonra iner. Bu dosyanın açılış ölçümüne etkisi **ölçülmedi**.
- **`test/calistir.sh` taşınabilir 4. adım ve tam regresyon:** yapılmadı. Bunlar koşulmadı: P35/R5/A01, sunucu+PostgreSQL, iki halk × iki dil × 667/880/1180, kayıt göçü, sekme kilidi, ödül tekilliği.
- Fiziksel cihaz, FPS/pil/ısı ölçümü ve gerçek oyunculu test yapılmadı; uydurulmadı.

## 5. Üç yönlü fark ve mekanik birleşim planı (`UC_YONLU_FARK.json`)
Karşılaştırılan üç kaynak: TABAN_V18_B1, ORTAK_ADAY ve depodaki `oyun-son/shared` (76 dosya).

| Durum | Dosya sayısı | Dosyalar |
|---|---|---|
| Üçü aynı | 63 | — |
| Depo farklı, aday = taban | 8 | content, destan, han, mana, meta, nufus, rules, zones |
| Depo = taban, aday değiştirmiş | 2 | anit, solo |
| Yalnız adayda (yeni dosya) | 1 | grup |
| Üçü de farklı | 2 | battle, modes |

**Kritik bulgu:** depodaki `shared/battle.js` **ENGINE_V = 11**, taban ve aday **18**. Ana oyun deposundaki motor, ortak mekanik adayından eski: v12–v18 Anıt raunt kuralları ve "bir rauntta her kahramana bir hamle" (v16) depoda yok. `modes.js`'te de fark var: taban bölge XP çarpanı (zMult), ortak `finish()` kazanç yolu, depo `battleAkce`.

**Yamaların kuru denemesi** (depodaki `shared/`'ın kopyası üzerinde `patch -p1 --dry-run`; depo değişmedi):
- `GEMINI_A32.patch`: modes.js'te 1/3 parça TUTMADI (hunk 2, satır 473: `finish(p, out)` ile depodaki `battleAkce` çakışıyor). solo.js temiz uygulandı.
- `OPUS_A32.patch`: battle.js'te 2/3 parça TUTMADI (satır 26 ENGINE_V ve satır 182; depo v11). anit.js, grup.js ve modes.js temiz uygulandı.

**Uygulama planı** (son birleşim sorumlusu için; bu turda uygulanmadı):
1. Önce depodaki `shared/`'ı TABAN_V18_B1'e taşı. 8 "depo farklı" dosyadaki depo hunk'larını tek tek değerlendir: bunlar A01/A02 hikâye ve B1 ekonomi değişiklikleri (destan 72 satır, modes `battleAkce`). Dosyayı bütünüyle eski kopyadan ezme.
2. Sonra Gemini A32, ardından Opus A32 yamalarını uygula. Bu sıra ORTAK_ADAY'ın üretiliş sırasıyla aynı; ORTAK_ADAY_HASH.json ile bayt düzeyinde doğrula.
3. ENGINE_V: depodaki eski kayıtlar ve tekrarlar v11 ile oynatılır. Battle sürüm koşullu (`this.v >= N`) olduğu için eski tekrarlar korunur. A39/V19 çakışmasında yeni bir sürüm numarası ayır.
4. İstemci uyumu: `combat.js` ve `ui-battle.js` motoru `new Battle(setup)` ve `v: b.eng` ile alıyor. Bu turdaki istemci değişiklikleri `shared/`'a dokunmuyor ve motor sürümünden bağımsız.
5. Sonra: A01 testleri, P35/R5, R28 gerçek mod regresyonu, PvE ve ödül tekilliği.

## 6. Neon bağlama sözleşmesi (UI ve ses varlığı sahibi Neon, bağlama ve işlev sahibi Opus)
- **Ses değiştirme:** aynı kimlik ve yolla dosya değiştirilir. Yollar:
  - `audio/v51/muzik/<id>.ogg|.m4a`
  - `audio/v51/amb/<id>.ogg|.m4a`
  - SFX ve NPC için ham dosyalar verilir; `v51-ses-hazirla.py` tek dosyaları ve `js/ses-v51-harita.js`'i yeniden üretir.
- **Eşlemeyi değiştirme:** yalnız `js/sfx.js` içindeki `V51_*` tabloları ve `v51Muzik()`. Kazançlar dosya başına `fg`, müzikte `g`.
- **Yeni yaratık çizimi:** `<id>/<id>__{bekleme,saldiri,vurulma,portre}.webp` (ejderde ayrıca `*2` pozları) → `v51-b2d-gom.py` → `js/b2d-o*.js`. Eşleme `js/yaratik2d.js` V51 bloğunda.
- **UI dosyaları:** bu turda Neon'un ekran düzenine dokunulmadı. Değişen tek UI satırları:
  - `ui-erisim.js`: altyazı kancası metin de alıyor (2 satır).
  - `ui-ses.js`: ses kancaları.
  - `ui-battle.js`: 1 satır.
  - Neon'un aynı dosyalardaki hunk'larıyla çakışırsa bu satırlar korunarak ayrıca birleştirilmeli.
- **Onaylı kalan kararlar:** açılış resmi, `audio/intro.*`, P23 portre önceliği, P35 kiti.

## 7. Açık engeller ve riskler
1. **Yayın dosya sınırı:** depoda `_tasarim` hariç 595 dosya var; sınır sürüm başına 511 (yeni ses 86 dosya, yeni yaratık paketi 5). Yayında seçim gerekiyor; seçenekleri ve kararı kullanıcıya bırakıyorum:
   - (a) yalnız `.ogg` ve `.mp3` yedekleri yayımlanır, `.m4a`'lar çıkarılır (iOS 17 öncesinde müzik eski MP3'e düşmez, sentez sese düşer);
   - (b) yayında kullanılmayan `img/items3d`, `models/test` ve benzerleri çıkarılır.
2. **AAC yolu:** gerçek iOS cihazında denenmedi. ffprobe ile geçerli olduğu doğrulandı; tarayıcıda çözülmesi doğrulanmadı.
3. **Bellek:** çözülmüş ses tamponu en çok 64 MB. Düşük bellekli Android'de ölçülmedi.
4. **Yaratık ölçeği:** saldırı ve vurulma pozlarında gövde boyu bekleme pozundan farklı olabilir; savaşta görsel denetim yapılmadı.

## 8. Geri dönüş
- **Kod:** `git revert 8f0833d`, ya da bayraklarla: `?v51y=0` (yaratık), `?v51ses=0` (ses), `dd_npcses='0'` (NPC).
- **Düzeltme yamaları:** `b2d_gom_raporu.json` her alanın eski SHA-256 değerini tutuyor. Gerekirse `git checkout 094aae8 -- oyun-son/js/b2d-y*.js oyun-son/js/b2d-sancak.js oyun-son/js/p26-savas-png.js`.

## 9. Fable notu
- Bu teslim nihai kabul değildir. Tarayıcı, cihaz ve dinleme kabulü yapılmadı (§4).
- Önerilen bağımsız denetim sırası:
  1. `node test/tarayici/v51_ses_yaratik.js sancak|ocak out.json shot.png` (sunucu: `python3 -m http.server 8765 -d oyun-son`)
  2. Savaşta o4/ob türleri (black_guard, gold_dragon dünya bossu)
  3. iOS'ta `.m4a` yedeği
  4. §5'teki motor birleşimi
