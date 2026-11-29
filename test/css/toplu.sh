#!/usr/bin/env bash
# Sırayla birden çok CSS dosyası için dosya.sh; her uygulamadan sonra hesaplanmış stil aynı kaldığından temel çekimler geçerli kalır.
KOK="$(cd "$(dirname "$0")/../.." && pwd)"; ISK="$1"; shift
for c in "$@"; do echo "=== $c $(date +%H:%M)"; bash "$KOK/test/css/dosya.sh" "$c" "$ISK" 2>&1 | grep -E "^\{|tur1|dogrulama|ortak|UYGULAN|HATA"; done
