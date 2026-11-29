#!/usr/bin/env bash
# Tek CSS dosyası için !important temizliği: hazırla → 6 yapılandırmada dene → karar (gerekenleri geri koy) → son CSS'le
# doğrula → fark kalırsa bir tur daha. Sonunda <iş>/son.css doğrulanmışsa oyun dosyasının üstüne kopyalanır.
# Kullanım: bash test/css/dosya.sh css/duzen.css <iş_kök>   (sunucu: python3 -m http.server 8765 -d oyun-son)
set -u; KOK="$(cd "$(dirname "$0")/../.." && pwd)"; CSS="$1"; ISK="$2"; AD=$(basename "$CSS" .css); IS="$ISK/$AD"; mkdir -p "$IS"
cd "$KOK"; node test/css/temizle.js hazirla "oyun-son/$CSS" "$IS" || exit 1
kontrol(){ rm -f "$IS"/k_*.json  # orijinal CSS'le eşzamanlı kontrol çekimleri (zaman gürültüsünü ayırmak için)
  for c in "sancak 880 406 s880" "ocak 880 406 o880" "sancak 667 375 s667"; do set -- $c; timeout 178 node test/css/anlik.js $1 $2 $3 "$IS/k_$4.json" >/dev/null 2>&1 & done; wait
  for c in "ocak 667 375 o667" "sancak 1180 820 s1180" "ocak 1180 820 o1180"; do set -- $c; timeout 178 node test/css/anlik.js $1 $2 $3 "$IS/k_$4.json" >/dev/null 2>&1 & done; wait; }
kos(){ local css="$1"; rm -f "$IS"/d_*.json
  for c in "sancak 880 406 s880" "ocak 880 406 o880" "sancak 667 375 s667" "ocak 667 375 o667"; do set -- $c; ESLESME_DOSYASI="$IS/secler.json" timeout 178 node test/css/anlik.js $1 $2 $3 "$IS/d_$4.json" "$CSS=$css" >/dev/null 2>&1 & done; wait
  for c in "sancak 1180 820 s1180" "ocak 1180 820 o1180"; do set -- $c; ESLESME_DOSYASI="$IS/secler.json" timeout 178 node test/css/anlik.js $1 $2 $3 "$IS/d_$4.json" "$CSS=$css" >/dev/null 2>&1 & done; wait; }
kos "$IS/deneme.css"; R=$(node test/css/temizle.js karar "oyun-son/$CSS" "$IS") || { echo "HATA tur1"; exit 1; }; echo "tur1 $R"
# Kabul: iki doğrulama turunda ORTAK eşleşmeyen fark kalmaması (zamana/yüklemeye bağlı farklar turdan tura değişir; CSS kaynaklı fark kalıcıdır)
for t in 2 3; do kos "$IS/son.css"; kontrol; R=$(node test/css/temizle.js karar "oyun-son/$CSS" "$IS") || { echo "HATA tur$t"; exit 1; }; echo "dogrulama$t $R"
  cut -d' ' -f1,2 "$IS/eslesmeyen.txt" | sort -u > "$IS/es_t$t.txt"; done
ORTAK=$(comm -12 "$IS/es_t2.txt" "$IS/es_t3.txt" | grep -c . || true); echo "ortak_fark $ORTAK"
if [ "$ORTAK" = 0 ]; then cp "$IS/son.css" "oyun-son/$CSS"; echo "UYGULANDI $CSS"; exit 0; fi
comm -12 "$IS/es_t2.txt" "$IS/es_t3.txt" | head -20; echo "UYGULANMADI $CSS (kalıcı fark)"; exit 1
