#!/usr/bin/env bash
# Korant tek komutluk kabul/regresyon koşucusu.
#   bash test/calistir.sh            → statik + birim/kabul (tarayıcısız, ~3 dk)
#   bash test/calistir.sh tarayici   → + Playwright duman turu (iki halk, 880×406)
# Çıkış kodu: herhangi bir test başarısızsa 1. Kayıtlar: test/son-kosu/
set -u
KOK="$(cd "$(dirname "$0")/.." && pwd)"; OYUN="$KOK/oyun-son"; LOG="$KOK/test/son-kosu"; mkdir -p "$LOG"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"; [ -n "${SRV:-}" ] && kill $SRV 2>/dev/null' EXIT
HATA=0; sonuc(){ printf '%-44s %s\n' "$1" "$2" | tee -a "$LOG/ozet.txt"; [ "$2" = GECTI ] || HATA=1; }
: > "$LOG/ozet.txt"
NODE="node --experimental-default-type=module"

# 1) Sözdizimi: her JS'i .mjs kopyası üzerinden denetle (.js'te sessiz geçebiliyor)
n=0; bad=0; while IFS= read -r f; do n=$((n+1)); cp "$f" "$TMP/x.mjs"; node --check "$TMP/x.mjs" 2>>"$LOG/sozdizimi.txt" || { echo "HATA $f" >>"$LOG/sozdizimi.txt"; bad=$((bad+1)); }; done < <(find "$OYUN/js" "$OYUN/shared" -name '*.js' -not -name '*-png.js' -not -path '*/vendor/*')
[ $bad = 0 ] && sonuc "Sözdizimi ($n dosya)" GECTI || sonuc "Sözdizimi ($bad/$n hatalı)" KALDI

# 2) Göreli import çözümü
node --experimental-vm-modules "$KOK/test/statik/importlar.mjs" "$OYUN" >"$LOG/import.txt" 2>&1 && sonuc "Göreli importlar" GECTI || sonuc "Göreli importlar" KALDI

# 3) V49/A01 kabul testleri (tek kök)
for t in KORANT_V22_ORS_TEST KORANT_V23_XP_RULE_TEST KORANT_V23_XP_BATTLE_TEST KORANT_V32_HISAR_SINIR_TEST KORANT_V33_KRISTAL_TEST KORANT_V34_KRISTAL_TEKNIK_TEST KORANT_V35_KRISTAL_MULTI_ROOM_TEST KORANT_V36_EKONOMI_TEST KORANT_V11_PVP_DISPATCH; do
  FIXED=1 timeout 170 $NODE "$KOK/test/kabul/a01/TESTLER/$t.mjs" "$OYUN" >"$LOG/$t.log" 2>&1 && sonuc "$t" GECTI || sonuc "$t" KALDI
done

# 4) P35 görev/dönem kabulü: eski kök = A01 öncesi kaynak (git'ten)
TABAN="${TABAN:-e5f6506~1}"; mkdir -p "$TMP/eski"; (cd "$KOK" && git archive "$TABAN" oyun-son | tar -x -C "$TMP/eski")
timeout 170 $NODE "$KOK/test/kabul/a01/P35_TEST/test/kabul.mjs" "$TMP/eski/oyun-son" "$OYUN" >"$LOG/p35_kabul.log" 2>&1 && sonuc "P35 görev kabulü (274)" GECTI || sonuc "P35 görev kabulü" KALDI
timeout 120 $NODE "$KOK/test/kabul/a01/P35_TEST/test/r5_kabul.mjs" "$TMP/eski/oyun-son" "$OYUN" >"$LOG/r5_kabul.log" 2>&1 && sonuc "R5 dönem politikası (40)" GECTI || sonuc "R5 dönem politikası" KALDI

# 5) V51 entegrasyon birim testleri (kayıt göçü, i18n, Şatom eşlemesi …)
for t in "$KOK"/test/birim/*.mjs; do [ -e "$t" ] || continue; b=$(basename "$t" .mjs)
  timeout 170 $NODE "$t" "$OYUN" >"$LOG/$b.log" 2>&1 && sonuc "birim/$b" GECTI || sonuc "birim/$b" KALDI; done

# 6) Sunucu + PostgreSQL (çoklu sunucu). PostgreSQL kurulamazsa ATLANDI yazılır (geçti sayılmaz).
[ -d "$KOK/sunucu/node_modules/pg" ] || (cd "$KOK/sunucu" && npm install --no-audit --no-fund >/dev/null 2>&1)
if DBU=$(bash "$KOK/test/sunucu/pg-hazirla.sh" 2>"$LOG/pg.txt"); then
  (cd "$KOK/sunucu" && DATABASE_URL="$DBU" timeout 170 node --test --test-concurrency=1 "$KOK/test/sunucu/sunucu.test.mjs") >"$LOG/sunucu.log" 2>&1 && sonuc "Sunucu + PostgreSQL (6 test)" GECTI || sonuc "Sunucu + PostgreSQL" KALDI
else printf '%-44s %s\n' "Sunucu + PostgreSQL" "ATLANDI (PostgreSQL yok)" | tee -a "$LOG/ozet.txt"; HATA=1; fi

# 7) İsteğe bağlı tarayıcı turu
if [ "${1:-}" = tarayici ]; then
  python3 -m http.server 8765 -d "$OYUN" >/dev/null 2>&1 & SRV=$!; sleep 1
  for r in sancak ocak; do timeout 175 node "$KOK/test/tarayici/duman.js" $r "$LOG/duman_$r.json" 880 406 yok >"$LOG/duman_$r.txt" 2>&1
    node -e "const j=require('$LOG/duman_$r.json');process.exit(j.err.length||!j.savas.sonuc||!j.adim.hub?1:0)" && sonuc "Tarayıcı duman $r (açılış+savaş)" GECTI || sonuc "Tarayıcı duman $r" KALDI; done
fi
echo; [ $HATA = 0 ] && echo "TÜMÜ GEÇTİ" || echo "BAŞARISIZ VAR (ayrıntı $LOG)"; exit $HATA
