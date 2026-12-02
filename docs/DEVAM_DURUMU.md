# Devam durumu (kalıcı kayıt)

Her tamamlanan iş, değişiklik, test sonucu ve devam noktası buraya eklenir (yeniden eskiden yeniye). Ayrıntılı oturum hafızası: `CLAUDE.md`.

## 02.12 — Fable V51 yapıtı temel alındı
Kullanıcı isteğiyle `oyun-son/` (`_tasarim` hariç) silindi, Fable yapıtı 6CMZb33vvmmqNc8EQ1iRaM (sürüm 1796215050-a5f3, Fable commit 3a070cd) ile değiştirildi; 410/410 SHA-256 eşleşti. Paketli derleme, düzenlenebilir kaynak değil. Duman testi 0 hata. Önceki kaynak: `d365286`.
SIRADAKİ: Fable kaynak ZIP'i + 00–03 devam dosyaları gelince kaynağı depoya al; o zamana kadar kod değişikliği yapılmaz.

## 29.11 (gece) — V51 son Opus teknik görevi
Girdi: KORANT_V51_OPUS_SON_TEKNIK_GOREVI + ortak ekler (scratchpad `v51g/`). Yapıldı: 39 özgün yaratık + 37 düzeltme (`8f0833d`), 18 müzik/22 ortam/48 SFX/36 NPC bağlama (aynı commit), teslim belgeleri `docs/v51-son/` (üç yönlü fark, yama kuru denemesi, Neon sözleşmesi). Testler: yaratık 420/420, ses 300/300, F-002 8/8, import 235/0.
Kullanıcı kararıyla ATLANDI: tarayıcı testi (yazıldı, koşulmadı), F-004 39 metin, F-013 ölçüm, taşınabilir calistir.sh + tam regresyon.
Kritik: depo shared/ ENGINE_V=11, ortak aday 18; A32 yamalarında 3 parça tutmuyor (rapor §5). Yayın: depo 595 dosya > 511 sınırı.
Teslim ZIP: KORANT_V51_SON_OPUS_01..03of03 (scratchpad teslim-son/, kullanıcıya gönderildi).

## 29.11 (son) — teslim
Toplu !important temizliği kullanıcı isteğiyle İPTAL (CSS değişmedi; araç test/css/). P35 başlık arma şeridi (`369ed21`), F-004 kalan 39, son koşu 17/17.
Teslim: TESLIM_RAPORU.md + tools/teslim_paketle.py → KORANT_V51_TESLIM_XXofNN.zip (her biri <30 MB, bağımsız).
SIRADAKİ (istenirse): K-08 dosya dosya temizlik, P35 ekran bazlı yerleşim, F-004 kalan 39, F-013 son 0,3 MB, Gemini görselleri gelince entegrasyon.

## 29.11 (devam) — kullanıcı kararları ve ilerleme
**Kararlar (29.11):** çok oyunculu testler ATLANDI · Android mağaza derleme profili ATLANDI · Şatom VAZGEÇİLDİ (yapılan değişiklik `384391a` ile geri alındı; Kapı eski hâlinde) · müzik kalitesi düşürüldü · P35'te adım adım görsel onay YOK, referanslara göre ilerlenir.
- `6273ac8`+`384391a` K-02/F-020 tek terim XP/Deneyim (XP); müzik Opus 48 kbps + 64 kbps MP3 yedeği → başkent yükü **13,2 MB** (28,8'den).
- `ce8dba9` P35 v2 UI kiti (26 parça, 164 KB) kabuk değişkenlerine bağlandı (`css/p35-kit.css`, kapatma `?p35=0`); P24 dilimleri değişkene çevrildi.
- `2b651f5` F-004 EN kalan TR 457 → 53 (`test/dil/F004_KALAN_53.json`).
- `0bd8e52` F-005 11 px altı yazı 45 → 0. `ceaef16` F-006 44 px altı hedef 42 → 20 (kalan yoğun ızgara).
- `docs/GEMINI_EKSIK_VARLIK_LISTESI.md/.json` kullanıcıya gönderildi.
**SIRADAKİ:** F-013 son 1,2 MB (12 MB hedefi) · P35 ekran bazlı yerleşim (başlık şeridi, referans düzenleri) · !important temizliği (K-08) · F-004 kalan 53 · teslim ZIP. Astra A03 hâlâ yüklenmedi.
Bilgi: Elentha'da Örs iç mekânı Yemin Pazarı ortak demircisini (kızıl göz sancaklı) kullanıyor — P30 onaylı sahne kararı, değiştirilmedi.

## 29.11 — V51 ana yazılım geliştirme ve entegrasyon (Opus)
Girdi: 13 ZIP + V50 nihai hedefler (scratchpad `gelen/`, kaynak `/root/.claude/uploads/e80ade2a-…/`). MEVCUT_OYUN 3 parça = depo `oyun-son/` ile birebir (467 dosya).
**Commit'ler (dal claude/add-skill-repos-rne7at, push edildi):**
- `e5f6506` A01 (GPT V49 kabul kaynağı) 59 dosya: 56 taban SHA-256 eşleşti; yamalı kaynakta 9 kabul testi + P35 274 + R5 40 geçti, yamasızda kaldı; tarayıcı iki halk 72 ekran 0 hata. Astra devam testi eski tabanla 45 hamle beraberlik farkına takılır (A01 notundaki V10/V11 taban farkı; beklenen).
- `2fcfc4a` test altyapısı: `bash test/calistir.sh [tarayici]` (sözdizimi, V8 import bağlama, A01 testleri, P35/R5, birim, sunucu+PostgreSQL, tarayıcı duman).
- `8411c2b` sunucu/ (yetkili Node sunucusu, PgStore, FileStore, auth) + F-002. PostgreSQL testi 6/6 (iki örnek tek veritabanı, çift harcama yok, oturum devri, stale). Tarayıcı PostgreSQL sunucusunda giriş+karakter+savaş.
- `4f6da84` F-001 (kayıt kurtarma/göç/yedek) + F-021 (sekme uyarısı 30 ms); test/tarayici/kayit.js 17/17.
- `252158d` docs/GEMINI_EKSIK_VARLIK_LISTESI.md (+.json): 7 eksik poz, 18 opak boss portresi, 39 geçici/tekrar çizim, 5 kenar kırpması; eksik karakter/yaratık/boss/eşya/yetenek 0.
- `0f3d281` F-013: 28,8 → 17,5 MB (SW engelli gerçek ağ; eski 7,6 MB ölçümüm servis çalışanı yüzünden YANLIŞTI). Kalan 7,1 MB müzik akışı.
**Bekleyen dış teslim:** Astra V51 A03 yüklenmedi (A02 de yok). Gemini/Astra limitte.
**Kullanıcı kararı bekleyen:** müzik bit hızı / yükleme müziği (F-013 ≤12 MB için), boss portrelerinin opak zemini tasarım mı.
**SIRADAKİ (öncelik):** K-03 Şatom/PvE kapısı → F-020 tek XP terimi (K-02) → K-05 Resurrection metin/motor denetimi → F-004 EN eksikleri (i18n denetim aracı) → F-005/006/007 yeniden ölçüm → base64 paketleri ikili dosyaya (F-013 ek ~1,5 MB) → !important/CSS (K-08) → F-024/025 sunucuyla çok oyunculu akış → F-003 mağaza derleme profili → P35 HUD/UI (en büyük iş; görsel onay döngüsü) → teslim ZIP.

## 28.11 — Görev ve yetki protokolü
- Opus (yönetici/entegratör/geliştirici) + Sonnet (risksiz araştırma/test/rapor) protokolü `CLAUDE.md` başına eklendi; çelişen eski kurallar güncellendi.
- Devam noktası: oyun tarafı 28.11 25. oturum durumunda (sürüm 42'ye dönüş); açık iş yok, kullanıcı yeni görev verecek.

## 02.12 — Bağımsız teknik danışmanlık raporu (kaynaksız)
- Girdi: Fable özgün kapanış mesajları + Astra nihai planı. Kaynak incelenmedi, test/simülasyon koşulmadı.
- Çıktı: `docs/KORANT_V51_BAGIMSIZ_TEKNIK_DANISMANLIK.md` + yapıt https://claude.ai/artifact/RjvLVgZTdU4AZu7NgJEBhD (özel).
- Öne çıkanlar: Yapıtta confirm()=false riski, yeni Yapıt bağlantısında kayıt taşınmaması, ölçüm köken karışıklığı, N=200 sınır hücresi belirsizliği, V8/JSC belirlenimcilik, dosya bütçesi 445/511, mekanik altın çıktı + örtme testi kapıları.

## 02.12 (akşam) — Opus Yapıt oyuncu kabulü 01 + müzik lisansı
- Girdi: KORANT_OPUS_YAPIT_TEST_GOREVI.zip (00_BASLA.md + KABUL_HAZIRLIK_03). Test: yerel sunucu, oyun-son (V51 yapıt dosyaları), Chromium 880×406 DPR 2,66, Elentha test karakteri.
- Teslim: KORANT_OPUS_YAPIT_KABUL_01.zip (23 MB; RAPOR.md 18 satır, 21 ekran, 2 savaş videosu, ses olay günlükleri). Kod değişmedi.
- Bulgular: R12 zafer jingle'ı (bt.victory) hiç tetiklenmiyor (Yüksek); R13 bt.special yığılması + sonuçtan sonra efekt; R08 Çanta işlem düğmeleri ekran dışı; R10 Örs taşsız Onayla geri bildirimsiz; R04 oluşturma hedefleri <44 px; R06 öğretici 3★/aşama 2 kilidi tutarsız.
- Lisans: oyun-son/audio/LISANS.md (ACE Music ToS 2026-11-01 madde 4.2; kök 4 mp3 kaynağı kullanıcı teyidi bekliyor; oyun içi atıf satırı Fable kaynağı gerektirir).
- SONRA: Kragmir yolu, EN, 667×375, Premium değerleri, Örs +5/kademe/Muska, Maelis/Yashka/Ahır, ses ayarları/altyazı, yenilgi/seviye jingle'ları. Betikler scratchpad t/ (h.js, ses.js, k2–k9).
