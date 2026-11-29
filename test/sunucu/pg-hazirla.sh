#!/usr/bin/env bash
# Yerel, izole PostgreSQL 16 kümesi (yalnız test): $PGDIR (varsayılan /tmp/korant-pg), port $PGPORT (55432).
# Çıktı: kullanılacak DATABASE_URL. Kullanım: export DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh)
set -e
PGDIR="${PGDIR:-/tmp/korant-pg}"; PGPORT="${PGPORT:-55432}"; BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)
U=postgres; as(){ if [ "$(id -u)" = 0 ]; then su $U -s /bin/bash -c "$*"; else bash -c "$*"; fi; }
if [ ! -f "$PGDIR/PG_VERSION" ]; then mkdir -p "$PGDIR"; [ "$(id -u)" = 0 ] && chown $U "$PGDIR"; as "$BIN/initdb -D $PGDIR -A trust -U korant >/dev/null"; fi
if ! as "$BIN/pg_ctl -D $PGDIR status >/dev/null 2>&1"; then as "$BIN/pg_ctl -D $PGDIR -o '-p $PGPORT -k /tmp -c listen_addresses=127.0.0.1' -l $PGDIR/log -w start >/dev/null"; fi
for db in korant_test korant_test_b; do psql -h 127.0.0.1 -p $PGPORT -U korant -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$db'" | grep -q 1 || psql -h 127.0.0.1 -p $PGPORT -U korant -d postgres -qc "CREATE DATABASE $db" ; done
echo "postgres://korant@127.0.0.1:$PGPORT/korant_test"
