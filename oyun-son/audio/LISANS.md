# Korant Online — Müzik ve Ses Lisans Kaydı

Bu dosya oyundaki müzik, ortam sesi, ses efekti ve NPC seslerinin kaynağını ve kullanım hakkını belgeler. Oyun kodu değildir; oyunun çalışmasını etkilemez.

## 1. Kaynak
- **Hizmet:** ACE Music (acemusic.ai), sağlayıcı **TimeDomain Inc.**
- **Model:** ACE-Step v1.5 XL (ACE Music'te "ACE-Step v1.5 XL" adıyla sunulan model; açık kaynak ACE-Step 1.5 ailesi, ACE Studio ve StepFun)
- **Geçerli şartlar:** ACE Music Terms of Service, sürüm **2026-11-01**, yürürlük 2026-11-01
- **Üreten:** oyunun geliştiricisi (ACE Music hesabıyla)

## 2. Kullanım hakkı (şartların 4.2 maddesi)
Şart metninden özgün alıntı:

> "For Outputs you create using the ACE-Step v1.5 model offered through ACE Music, including the model displayed as ACE-Step v1.5 XL, we continue the existing free-use and commercial-use policy. […] As between you and ACE Music, you retain ownership of those Outputs to the extent ownership rights exist under applicable law. You may use them for personal, educational, nonprofit, and commercial purposes without an additional license fee payable to ACE Music. Attribution to ACE Music is appreciated but is not required. These permissions are not conditional on maintaining a paid subscription."

Özet:
| Konu | Durum |
|---|---|
| Ticari kullanım (Google Play, oyun içi satış) | İzinli, ek lisans ücreti yok |
| Çıktı sahipliği | Geliştiricide, yasanın tanıdığı ölçüde |
| Atıf | Zorunlu değil (takdir edilir); oyunda yine de verilecek |
| Ücretli abonelik | Gerekmiyor |
| Münhasırlık | Yok; yapay zekâ çıktısında telif koruması ülkeye göre sınırlı olabilir |
| Sınır | Üçüncü taraf hakları ve kabul edilebilir kullanım kuralları saklı (madde 4.1, 4.2) |

## 3. Riskler ve yükümlülükler
- Girdi olarak başkasına ait şarkı, ses kaydı ya da ses yüklenmediyse risk düşüktür. Yüklendiyse o parça için hak belgesi gerekir (madde 4.1: "Being able to upload or process a file is not proof that you have the required rights").
- Bir çıktı bilinen bir eserle belirgin benziyorsa kullanılmamalıdır. ACE-Step README'si de üslup benzerliği riskini kabul eder ve yapay zekâ kullanımının belirtilmesini ister.
- Açık kaynak ACE-Step 1.5 kodu MIT lisanslıdır (github.com/ace-step/ACE-Step-1.5). Oyun modelin kodunu veya ağırlıklarını dağıtmadığı için MIT metninin oyuna eklenmesi gerekmez. Ağırlıkların Hugging Face kartındaki lisans alanı bu kayıtta doğrulanamadı; çıktılar ACE Music üzerinden alındığı için geçerli belge yukarıdaki Kullanım Şartları'dır.
- Google Play'de yapay zekâ ile üretilmiş içerik beyanı yapılacak.

## 4. Kanıt saklama
- [ ] Şart sayfasının (sürüm 2026-11-01) PDF/ekran görüntüsü → `_tasarim/lisans/ACE_Music_ToS_2026-11-01.pdf` (kullanıcı ekleyecek)
- [ ] Mümkünse ACE Music hesabındaki üretim geçmişinin dışa aktarımı veya ekran görüntüleri
- [ ] Aşağıdaki tabloda her parça için istem ve üretim tarihi

## 5. Oyun içi atıf (öneri; kod değişikliği Fable kaynağında yapılacak)
- **TR:** Müzik ve ses efektleri: ACE Music (ACE-Step v1.5 XL) ile yapay zekâ destekli üretildi.
- **EN:** Music and sound effects: created with AI using ACE Music (ACE-Step v1.5 XL).
Yer: Ayarlar → Hesap → Emeği Geçenler. Durum: **SONRA YAPILACAK** (derlemede kaynak yok; Fable kaynak ZIP'i commit 3a070cd gerekli).

## 6. Dosya envanteri
Süre ve SHA-256 (ilk 16 hane) bu klasördeki dosyalardan 02.12.2026'da ölçüldü. Kök klasördeki 4 dosyanın kaynağı **kullanıcı teyidi bekliyor** (ACE ile mi üretildi, başka kaynaktan mı?). İstem/tarih sütunlarını geliştirici doldurur.

| Dosya | Boyut | Süre | SHA-256 (16) | Kaynak | Üretim tarihi | İstem / not |
|---|---|---|---|---|---|---|
| `arka-plan.mp3` | 1.33 MB | 2:54.9 | `76674bc9f02e8d8b` | Teyit bekliyor | | |
| `boss.mp3` | 0.81 MB | 1:45.7 | `91d29eab0a2c7971` | Teyit bekliyor | | |
| `intro.mp3` | 1.77 MB | 2:34.6 | `8750d50eba50b5a0` | Teyit bekliyor | | |
| `kizil-goz.mp3` | 1.20 MB | 2:37.6 | `cbec03c6eb185460` | Teyit bekliyor | | |
| `v51/npc-elentha.mp3` | 0.48 MB | 0:56.8 | `1f7688b90e11b756` | ACE-Step v1.5 XL | | |
| `v51/npc-kragmir.mp3` | 0.40 MB | 0:46.7 | `8dd1d2cd4d147e27` | ACE-Step v1.5 XL | | |
| `v51/sfx.mp3` | 0.57 MB | 0:54.0 | `53f0d1f9c8139619` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_acik_dunya_kesif.mp3` | 0.47 MB | 0:32.0 | `b75785c9f37ba9fe` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_ahir.mp3` | 0.42 MB | 0:28.7 | `113b12cb2c62aa88` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_balikcilik.mp3` | 0.54 MB | 0:32.0 | `9edad1e5b58e6c01` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_elentha_gece.mp3` | 0.49 MB | 0:32.0 | `ba965382c65c6d81` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_elentha_gunduz.mp3` | 0.42 MB | 0:32.0 | `cb47864131538dc5` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_han.mp3` | 0.67 MB | 0:32.0 | `1700556cde49677d` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_hava_ruzgar.mp3` | 0.40 MB | 0:28.7 | `dee177b539c1a3de` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_hava_sis.mp3` | 0.36 MB | 0:32.0 | `d7c2cdfac37d5413` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_hava_yagmur.mp3` | 0.63 MB | 0:32.0 | `b28d9981a426e7a9` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_karaborsa.mp3` | 0.42 MB | 0:32.0 | `3d3c2ac6a9796c72` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_klan_karargahi.mp3` | 0.64 MB | 0:32.0 | `133a41b029d91eee` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_kragmir_gece.mp3` | 0.71 MB | 0:32.0 | `8e3a2005d0703e0a` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_kragmir_gunduz.mp3` | 0.38 MB | 0:32.0 | `1637385683113f48` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_maden.mp3` | 0.28 MB | 0:32.0 | `ffc3236a5c57d3b5` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_ors.mp3` | 0.74 MB | 0:32.0 | `dc76c6b1a746b971` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_taht_salonu.mp3` | 0.42 MB | 0:25.3 | `33eb6c1c18fbf6f1` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_yemin_pazari.mp3` | 0.42 MB | 0:28.6 | `9657a4be60e0c37d` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_zindan_zkule.mp3` | 0.36 MB | 0:25.3 | `c47a63bd3a35d89f` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_zindan_zkuyu.mp3` | 0.26 MB | 0:32.0 | `1375e9a45b52af08` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_zindan_zmuhur.mp3` | 0.44 MB | 0:32.0 | `70353baee5715c52` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_zindan_zocak.mp3` | 0.81 MB | 0:32.0 | `477733413d7244a6` | ACE-Step v1.5 XL | | |
| `v51/amb/amb_zindan_zyarik.mp3` | 0.40 MB | 0:28.7 | `f9498aff11d2b9ae` | ACE-Step v1.5 XL | | |
| `v51/muzik/m01_elentha_baskent.mp3` | 2.33 MB | 2:14.4 | `f9220e3f140804d9` | ACE-Step v1.5 XL | | |
| `v51/muzik/m02_kragmir_baskent.mp3` | 2.40 MB | 2:16.2 | `135bf7ca02db7254` | ACE-Step v1.5 XL | | |
| `v51/muzik/m03_acik_dunya_kesif.mp3` | 2.31 MB | 2:11.2 | `b33d9f91b7ef8226` | ACE-Step v1.5 XL | | |
| `v51/muzik/m04_acik_dunya_karanlik.mp3` | 2.30 MB | 2:13.9 | `6b5ca4885d49a361` | ACE-Step v1.5 XL | | |
| `v51/muzik/m05_pve_farm.mp3` | 2.32 MB | 2:12.2 | `3eadcb5aa86557ff` | ACE-Step v1.5 XL | | |
| `v51/muzik/m06_zindan.mp3` | 2.36 MB | 2:12.7 | `410ad19f09840886` | ACE-Step v1.5 XL | | |
| `v51/muzik/m07_boss.mp3` | 2.35 MB | 2:12.0 | `8d001819e3319cf4` | ACE-Step v1.5 XL | | |
| `v51/muzik/m08_dunya_baskini.mp3` | 2.34 MB | 2:11.2 | `a5b334bde6136277` | ACE-Step v1.5 XL | | |
| `v51/muzik/m09_pvp_arena.mp3` | 2.31 MB | 2:12.9 | `6ebe97b953aa2331` | ACE-Step v1.5 XL | | |
| `v51/muzik/m10_sancak_anit.mp3` | 2.48 MB | 2:15.8 | `8e4cc0f5daf0a09d` | ACE-Step v1.5 XL | | |
| `v51/muzik/m11_hisar_kusatma.mp3` | 2.43 MB | 2:11.3 | `f3d5d57884e727fc` | ACE-Step v1.5 XL | | |
| `v51/muzik/m12_kristal_nobeti.mp3` | 2.33 MB | 2:13.1 | `6070605521e59582` | ACE-Step v1.5 XL | | |
| `v51/muzik/m13_hikaye_destan.mp3` | 2.27 MB | 2:09.2 | `3f356656bc9d21a4` | ACE-Step v1.5 XL | | |
| `v51/muzik/m14_han.mp3` | 2.27 MB | 2:09.3 | `6a5af2488d564854` | ACE-Step v1.5 XL | | |
| `v51/muzik/s01_zafer.mp3` | 0.17 MB | 0:09.5 | `25180add467d1d76` | ACE-Step v1.5 XL | | |
| `v51/muzik/s02_yenilgi.mp3` | 0.18 MB | 0:09.5 | `07a00c5be95ddaae` | ACE-Step v1.5 XL | | |
| `v51/muzik/s03_seviye_atlama.mp3` | 0.16 MB | 0:09.5 | `9bf1d772aa61bfb9` | ACE-Step v1.5 XL | | |
| `v51/muzik/s04_cagri_borusu.mp3` | 0.16 MB | 0:09.0 | `a577fcc0635ac84c` | ACE-Step v1.5 XL | | |

_Kayıt: 02.12.2026. Şart metni değişirse yeni sürüm ayrı satırla eklenir; eski sürümle üretilen çıktılar için madde 4.2 önceki izinlerin korunduğunu belirtir._
