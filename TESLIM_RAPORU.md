# Korant Online — V51 teslim raporu (Opus, 29.11.2026)

Tek kaynak depo: `fatihkurnzz/K-z-l-safak`, dal `claude/add-skill-repos-rne7at`. Oyun `oyun-son/`, sunucu `sunucu/`, testler `test/`,
araçlar `tools/` ve `oyun-son/_tasarim/araclar/`, belgeler `docs/`. Yayın, mağaza başvurusu ve gerçek ödeme YOK (kapsam dışı).

## 1. Kurulum, çalıştırma, test

```bash
# Oyun (yerel kayıtlı derleme)
python3 -m http.server 8765 -d oyun-son            # http://localhost:8765
# Yetkili sunucu (dosya deposu ya da PostgreSQL; aynı veritabanına birden çok örnek = çoklu sunucu)
cd sunucu && npm install && node sunucu.mjs          # http://localhost:8080
DATABASE_URL=postgres://… PORT=8081 node sunucu.mjs
DD_YEREL=1 node sunucu.mjs                           # yerel derlemeyi brotli + Range ile sunar
# Tüm kabul/regresyon (sözdizimi, import bağlama, A01 kabul, P35 görev, R5 dönem, birim, sunucu+PostgreSQL)
bash test/calistir.sh            # + tarayıcı duman turu: bash test/calistir.sh tarayici
```
Tarayıcı araçları (Playwright): `test/tarayici/duman.js` (açılış, ağ yükü, ekran turu, savaş), `kayit.js` (F-001/F-021),
`olcu.js` (F-005/F-006), `dil.js` (F-004). Varlık envanteri: `test/envanter/`. CSS temizliği: `test/css/`.

## 2. Bu turda yapılanlar (her biri ayrı commit)

| Konu | Sonuç | Kanıt |
|---|---|---|
| A01 (GPT V49 kabul kaynağı) | 59 dosya uygulandı; 56 taban SHA-256 eşleşti | 9 kabul testi yamalı kaynakta geçer, yamasızda kalır; P35 274/274, R5 40/40 |
| Sunucu + PostgreSQL | Node sunucusu, PgStore (MemoryStore ile birebir anlam), hesap/oturum, brotli, Range | `test/sunucu` 6/6: iki örnek tek veritabanı, eşzamanlı günlük ödül tek kez, oturum devri, stale kilidi |
| F-001 kayıt koruması/göç | Bozuk kayıt ezilmez, ayrı anahtar + kurtarma kartı + önceki-sürüm yedeği + v1→v2 göç | `test/tarayici/kayit.js` 17/17 |
| F-002 | Mağaza profilinde dev.* kurallarda da kapalı; sunucuda kapalı | `test/birim/f002_dev_kapisi.mjs` |
| F-021 | Başka sekme açılınca 30 ms içinde uyarı + "Buradan devam et" | `kayit.js` |
| F-013 açılış yükü | 28,8 → 12,3 MB (SW engelli gerçek ağ, brotli'li sunucu) | `duman.js` (SW_ENGEL=1 BEKLE_MS=30000) |
| K-02/F-020 | Tek terim: Deneyim (XP) / XP; EN Experience (XP) | — |
| P35 UI kiti | 26/28 RGBA parça (WebP 164 KB) kabuğa bağlı; başlık arma şeridi; iki halk | ekran çekimleri |
| F-004 EN | Türkçe kalan 457 → 39 (harita/sancak SVG dahil) | `test/dil/F004_KALAN.json` |
| F-005 | 11 px altı yazı 45 → 0 (880×406, 72 ekran, iki halk) | `olcu.js` |
| F-006 | 44 px altı hedef 42 → 20 (kalan yoğun ızgara, kullanıcı kararı) | `olcu.js` |
| K-08 !important | araç hazır, uygulanmadı (§3) | `test/css/` |
| Gemini listesi | 7 eksik poz, 18 opak boss portresi, 39 geçici çizim, 5 kenar kırpması | `docs/GEMINI_EKSIK_VARLIK_LISTESI.md` |

Kullanıcı kararları (29.11): çok oyunculu testler ve Android mağaza profili atlandı; Şatom vazgeçildi (geri alındı);
müzik kalitesi düşürüldü (Opus 32 kbps + 64 kbps MP3 yedeği); P35 adım adım onaya sunulmadı; Astra A03 beklenmedi.

## 3. K-08 !important temizliği
Bu turda uygulanmadı (kullanıcı toplu temizliği iptal etti). Mevcut: 2.851 `!important`; bu turda yeni `!important` EKLENMEDİ
(P35 kiti ve F-005/F-006 düzeltmeleri değişkenlerle ve kaynak kurallarda yapıldı).
Kanıta dayalı araç hazır: `bash test/css/dosya.sh css/<dosya>.css <iş_klasörü>` — dosyadaki `!important`'lar kaldırılır, iki halk ×
667/880/1180'de 40 ekran + VS + savaş hesaplanmış stilleri tabanla karşılaştırılır (tohumlanmış rastgelelik, eşzamanlı kontrol çekimi);
fark yaratanlar geri konur; iki doğrulama turunda ortak fark yoksa uygulanır. Dosya başına ~13 dk. İlk deneme (p33-kabul.css): 164'ten 132'si
kaldırılabilir, 28'i gerekli çıktı (son doğrulama tamamlanmadan durduruldu).

## 4. Son doğrulama
`bash test/calistir.sh tarayici` → 17/17 GEÇTİ (sözdizimi 200 dosya, import 228 modül, 9 A01 kabul testi, P35 274, R5 40, F-002, sunucu+PostgreSQL 6/6, iki halk tarayıcı açılış+savaş).

## 5. Açık kalanlar (başarılı kabul sayılmaz)
- Gerçek Android cihazda soğuk açılış, FPS, pil, ısı: ortamda cihaz yok (F-014).
- F-013: 12 MB hedefine ~0,3 MB kaldı (kalanlar açılış için gerekli kit/karakter/fragman görselleri).
- F-004: 39 metin (bileşik rehber satırları, element takı adları, bot sohbet satırları).
- F-006: 20 yoğun ızgara hedefi (kullanıcı kararıyla korunuyor).
- P35: ekran bazlı referans yerleşimleri (108 referansla ekran ekran düzen eşleme) tamamlanmadı; kit ve başlık şeridi tüm pencerelerde.
- K-08: 2.851 `!important` duruyor (araç hazır).
- Gemini listesindeki görseller (Gemini limiti nedeniyle üretilmedi). Astra/GPT denge teslimleri gelmedi.
- Sunucu: gerçek ödeme, TLS sonlandırma, yönetici paneli kapsam dışı.
