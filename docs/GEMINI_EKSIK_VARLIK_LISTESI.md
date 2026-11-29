# Gemini üretim listesi — eksik ve hatalı 2B varlıklar (V51)

Kaynak: `oyun-son/` (A01 sonrası) gömülü paketlerinin gerçek içeriği; araç `test/envanter/` (gorsel_envanter.mjs → gorsel_alfa.py → gemini_liste.py). Yalnız eksik/hatalı olanlar listelenir. 3B savaş kapsam dışı.

Taranan: 146 yaratık/boss kimliği, 16 kahraman seti × 7 poz, 698 eşya tabanı, 203 yetenek kartı, 1596 gömülü görsel.

## Eksik karakter kimlikleri (0)

Yok — eksik bulunmadı.

## Eksik yaratık kimlikleri (0)

Yok — eksik bulunmadı.

## Eksik boss kimlikleri (0)

Yok — eksik bulunmadı.

## Eksik eşya ve ekipman ikonları (0)

Yok — eksik bulunmadı.

## Eksik yetenek kartları (0)

Yok — eksik bulunmadı.

## Eksik animasyon pozları (7)

| Kimlik | Ad | Dosya → anahtar | Hata | Gerekli görsel |
|---|---|---|---|---|
| `giant_golem` | Dev Golem | `js/p26-savas-png.js → kul-lordu` | eksik pozlar: saldiri, vurulma (savaşta bekleme pozu yerine kullanılıyor) | 448×448 RGBA WebP (iki evre) |
| `giant_golem` | Dev Golem | `js/p26-savas-png.js → kul-lordu` | boss 2. evre çizimi yok (bekleme2/saldiri2/vurulma2); evre geçişinde aynı çizim kalıyor | 448×448 RGBA WebP (iki evre) |
| `mana_predator` | Mana Avcısı | `js/p26-savas-png.js → kadim` | eksik pozlar: saldiri, vurulma (savaşta bekleme pozu yerine kullanılıyor) | 448×448 RGBA WebP (iki evre) |
| `mana_predator` | Mana Avcısı | `js/p26-savas-png.js → kadim` | boss 2. evre çizimi yok (bekleme2/saldiri2/vurulma2); evre geçişinde aynı çizim kalıyor | 448×448 RGBA WebP (iki evre) |
| `lamia` | Lamia | `js/b2d-y4.js → lamia` | eksik pozlar: saldiri, vurulma (savaşta bekleme pozu yerine kullanılıyor) | 384×384 RGBA WebP (şeffaf zemin, sola bakan, ayaklar alt kenarda) |
| `snake_queen` | Yılan Kraliçe | `js/b2d-y4.js → snake_queen` | eksik pozlar: saldiri, vurulma (savaşta bekleme pozu yerine kullanılıyor) | 384×384 RGBA WebP (şeffaf zemin, sola bakan, ayaklar alt kenarda) |
| `gold_dragon` | Altın Ejder | `js/b2d-yb.js → dragon_lightning` | eksik pozlar: saldiri, vurulma (savaşta bekleme pozu yerine kullanılıyor) | 448×448 RGBA WebP (iki evre) |

## Hatalı alfa kanalları (18)

| Kimlik | Ad | Dosya → anahtar | Hata | Gerekli görsel |
|---|---|---|---|---|
| `mana_predator` |  | `js/p26-savas-png.js → kadim.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 256×256 → 128×128 RGBA WebP, şeffaf zemin |
| `giant_golem` |  | `js/p26-savas-png.js → kul-lordu.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 256×256 → 128×128 RGBA WebP, şeffaf zemin |
| `werewolf,lycan,loup_garou` |  | `js/b2d-y1.js → kurtadam.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `tree_ghost_king` |  | `js/b2d-y2.js → agac-hayaleti-krali.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `lizardman_captain` |  | `js/b2d-y2.js → kertenkele-yuzbasi.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `harpy_queen` |  | `js/b2d-y3.js → harpi-kralicesi.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `manticore` |  | `js/b2d-y3.js → mantikor.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `meganthereon` |  | `js/b2d-y3.js → megantereon.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `centaur_captain` |  | `js/b2d-y3.js → sentor-yuzbasi.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `troll_king` |  | `js/b2d-y3.js → trol-krali.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `bozdag` |  | `js/b2d-y4.js → adsiz.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `lich` |  | `js/b2d-y4.js → lic.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `erlik` |  | `js/b2d-y4.js → maresal-marven.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `death_knight` |  | `js/b2d-y4.js → olum-sovalyesi.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `devsolucan` |  | `js/b2d-yb.js → dev-solucan.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `kristalbekci` |  | `js/b2d-yb.js → kristal-muhafizi.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `karaduman` |  | `js/b2d-yb.js → kul-agasi-karadun.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |
| `lavyurek` |  | `js/b2d-yb.js → lav-yurek.portre` | portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor | 128×128 → 128×128 RGBA WebP, şeffaf zemin |

## Yanlış görsele bağlanan varlıklar (0)

Yok — eksik bulunmadı.

## Geçici veya tekrar kullanılan görseller (39)

| Kimlik | Ad | Dosya → anahtar | Hata | Gerekli görsel |
|---|---|---|---|---|
| `man_eating_tarantula` | Yamyam Tarantula | `js/b2d-y2.js → tarantula` | kendi çizimi yok; "tarantula" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: tarantula) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `machairodus` | Mahirodus | `js/b2d-y3.js → bozkir-kilic-disi` | kendi çizimi yok; "bozkir-kilic-disi" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: smilodon) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `troll_shaman` | Trol Kamı | `js/b2d-y3.js → trol` | kendi çizimi yok; "trol" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: troll) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `troll_witch_doctor` | Trol Otacısı | `js/b2d-y3.js → trol` | kendi çizimi yok; "trol" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: troll) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `half_troll_warrior` | Yarı Trol Savaşçı | `js/b2d-y3.js → trol-savasci` | kendi çizimi yok; "trol-savasci" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: troll_warrior) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `troll_captain` | Trol Yüzbaşı | `js/b2d-y3.js → kaya-trolu` | kendi çizimi yok; "kaya-trolu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: troll_berserker) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `half_troll_captain` | Yarı Trol Yüzbaşı | `js/b2d-y3.js → trol-savasci` | kendi çizimi yok; "trol-savasci" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: troll_warrior) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `centaur_sniper` | Sentor Keskin Nişancı | `js/b2d-y3.js → sentor-okcu` | kendi çizimi yok; "sentor-okcu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: centaur_archer) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `twin_ape` | İkiz Maymun | `js/b2d-y3.js → maymun` | kendi çizimi yok; "maymun" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: ape) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `stegodon` | Stegodon | `js/b2d-y3.js → mastodon` | kendi çizimi yok; "mastodon" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: mastodon) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `lycan` | Likan | `js/b2d-y1.js → kurtadam` | kendi çizimi yok; "kurtadam" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: werewolf) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `loup_garou` | Kurt Kılıklı | `js/b2d-y1.js → kurtadam` | kendi çizimi yok; "kurtadam" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: werewolf) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `specter` | Hortlak | `js/b2d-y4.js → sis-hayaleti` | kendi çizimi yok; "sis-hayaleti" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: ghost_warrior) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `phantom` | Hayal | `js/b2d-y4.js → hayalet` | kendi çizimi yok; "hayalet" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `shadow` | Gölge | `js/b2d-y4.js → yas-ruhu` | kendi çizimi yok; "yas-ruhu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wraith) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `red_ghost` | Kızıl Hayalet | `js/b2d-y4.js → hayalet` | kendi çizimi yok; "hayalet" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `wandering_spectre` | Gezgin Hortlak | `js/b2d-y4.js → sis-hayaleti` | kendi çizimi yok; "sis-hayaleti" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: ghost_warrior) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `shadow_spectre` | Gölge Hortlak | `js/b2d-y4.js → yas-ruhu` | kendi çizimi yok; "yas-ruhu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wraith) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `mana_spectre` | Mana Hortlağı | `js/b2d-y4.js → yas-ruhu` | kendi çizimi yok; "yas-ruhu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wraith) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `mage_ghost` | Büyücü Hayalet | `js/b2d-y4.js → olu-buyucu` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `wandering_knight_ghost` | Gezgin Şövalye Hayaleti | `js/b2d-y4.js → lanetli-sovalye` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `dark_soldier` | Kara Asker | `js/b2d-y4.js → kul-muhafizi` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `black_guard` | Kara Muhafız | `js/b2d-y4.js → kul-muhafizi` | kendi çizimi yok; "kul-muhafizi" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: dark_soldier) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `doom_soldier` | Kıyamet Askeri | `js/b2d-y4.js → kul-muhafizi` | kendi çizimi yok; "kul-muhafizi" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: dark_soldier) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `shade_knight` | Gölge Şövalye | `js/b2d-y4.js → kara-sovalye` | kendi çizimi yok; "kara-sovalye" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: dark_knight) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `shadow_knight` | Karanlık Şövalye | `js/b2d-y4.js → lanetli-sovalye` | kendi çizimi yok; "lanetli-sovalye" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: wandering_knight_ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `dread_knight` | Dehşet Şövalyesi | `js/b2d-y4.js → lanetli-sovalye` | kendi çizimi yok; "lanetli-sovalye" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wandering_knight_ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `doom_knight` | Kıyamet Şövalyesi | `js/b2d-y4.js → kara-sovalye` | kendi çizimi yok; "kara-sovalye" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: dark_knight) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `revenge_knight` | İntikam Şövalyesi | `js/b2d-y4.js → lanetli-sovalye` | kendi çizimi yok; "lanetli-sovalye" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wandering_knight_ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `death_wizard` | Ölüm Büyücüsü | `js/b2d-y4.js → olu-buyucu` | kendi çizimi yok; "olu-buyucu" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: mage_ghost) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `screamer` | Çığlıkçı | `js/b2d-y4.js → yas-ruhu` | kendi çizimi yok; "yas-ruhu" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: wraith) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `lamentation` | Ağıtçı | `js/b2d-y4.js → yas-ruhu` | kendi çizimi yok; "yas-ruhu" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: wraith) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `death_mare` | Ölüm Kısrağı | `js/b2d-y4.js → kabus-ati` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `dread_mare` | Dehşet Kısrağı | `js/b2d-y4.js → gece-kisragi` | kendi çizimi yok; "gece-kisragi" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: shade_mare) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `nightmare` | Karabasan | `js/b2d-y4.js → kabus-ati` | kendi çizimi yok; "kabus-ati" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: death_mare) | 384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre |
| `red_dragon_hatchling` | Kızıl Ejder Yavrusu | `js/b2d-yb.js → dragon_fire` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 448×448 RGBA WebP, 2 evre × (bekleme, saldırı, vurulma) + 128×128 portre |
| `bone_dragon` | Kemik Ejder | `js/b2d-yb.js → dragon_ice` | kendi çizimi yok; "dragon_ice" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: blue_dragon) | 448×448 RGBA WebP, 2 evre × (bekleme, saldırı, vurulma) + 128×128 portre |
| `gold_dragon` | Altın Ejder | `js/b2d-yb.js → dragon_lightning` | çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi) | 448×448 RGBA WebP, 2 evre × (bekleme, saldırı, vurulma) + 128×128 portre |
| `red_dragon` | Kızıl Ejder | `js/b2d-yb.js → dragon_fire` | kendi çizimi yok; "dragon_fire" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: red_dragon_hatchling) | 448×448 RGBA WebP, 2 evre × (bekleme, saldırı, vurulma) + 128×128 portre |

## Kenar kırpılması (düşük öncelik) (5)

| Kimlik | Ad | Dosya → anahtar | Hata | Gerekli görsel |
|---|---|---|---|---|
| `sancak/buyucu-erkek` |  | `js/b2d-sancak.js → buyucu-erkek.saldiri-vurus` | nesne tuval kenarına 0 px değiyor (sol): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli | 384×512 RGBA WebP (aynı tuval, ayak çizgisi korunarak) |
| `sancak/suikastci-erkek` |  | `js/b2d-sancak.js → suikastci-erkek.saldiri-vurus` | nesne tuval kenarına 0 px değiyor (sağ): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli | 384×512 RGBA WebP (aynı tuval, ayak çizgisi korunarak) |
| `sancak/suikastci-kadin` |  | `js/b2d-sancak.js → suikastci-kadin.saldiri-vurus` | nesne tuval kenarına 0 px değiyor (sağ): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli | 384×512 RGBA WebP (aynı tuval, ayak çizgisi korunarak) |
| `lizardman_captain` |  | `js/b2d-y2.js → kertenkele-yuzbasi.saldiri` | nesne tuval kenarına 0 px değiyor (sol): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli | 448×448 RGBA WebP (aynı tuval, ayak çizgisi korunarak) |
| `lizardman_captain` |  | `js/b2d-y2.js → kertenkele-yuzbasi.saldiri2` | nesne tuval kenarına 0 px değiyor (sol): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli | 448×448 RGBA WebP (aynı tuval, ayak çizgisi korunarak) |
## Notlar ve kapsam sınırları

- **Tam olanlar (listeye alınmadı):** 16 kahraman seti (2 halk × 4 sınıf × 2 cinsiyet) × 7 poz eksiksiz ve bayt-kopyası yok; 146 yaratık/boss kimliğinin hepsinin 2B çizimi var; 698 eşya/ekipman tabanının hepsinin boyalı esya2 simgesi var; 172 oyuncu yeteneğinin hepsinin kartı var; 4 NPC (Halvor, Bran, Nessa, Maelis) + kral/öğretici yüzleri var.
- **Bilerek kapalı, listeye alınmadı:** T3 yüksek kademe görünümü (kullanıcı kararı), 3B savaş, P34-10.
- **Kimlik sapması (P34-06):** `lamia`, `snake_queen`, `gold_dragon` için gelen saldırı/vurulma pozları kimlik tutmadığı için kabul edilmedi; yeni pozlar mevcut bekleme çiziminin kimliğine (yüz, renk, silüet) birebir uymalı.
- **Kul Lordu / Kadim (P26, kullanıcı onaylı):** `giant_golem` ve `mana_predator` onaylı P26 çizimlerine bağlı; bu çizimlerde yalnız bekleme var. Pakette kullanılmayan G3 çizimleri `dev-golem` (y2) ve `mana-avcisi` (y4) duruyor; onaylı karar değiştirilmeden P26 çizimine saldırı/vurulma/2. evre istenmeli.
- **Kullanılmayan teslimler (bilgi):** `dragon_earth`, `dragon_poison` (yb) hiçbir kimliğe bağlı değil.
- **Boss portrelerindeki opak zemin:** 18 boss/kaptan portresi kare koyu zeminli (RGB). Tasarım tercihi olarak onaylandıysa bu satırlar düşer; onaylı değilse şeffaf kesim istenmeli (sıradan 128 yaratık portresi şeffaf).
- **Taranmayanlar:** sarf malzemesi simgeleri (iksir, taş, parşömen, tılsım, kor) ve arayüz glifleri bu otomatik denetime dahil değildir; P35 UI kiti ayrı iştir.
- Yeniden üretme: `node --experimental-default-type=module test/envanter/gorsel_envanter.mjs oyun-son <klasör>` → `python3 -I test/envanter/gorsel_alfa.py <klasör>` → `python3 -I test/envanter/gemini_liste.py <klasör> oyun-son docs/GEMINI_EKSIK_VARLIK_LISTESI.md`.
