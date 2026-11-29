# Korant sunucusu (V51)

Yetkili oyun sunucusu. İstemci (`oyun-son/js/api.js`, uzak kip) hiçbir sonucu kendi hesaplamaz; her işlem burada
`shared/world.js dispatch` ile — çevrimdışı deneme kipindeki **aynı** kurallarla — uygulanır.

| Dosya | Görev |
|---|---|
| `sunucu.mjs` | HTTP: statik oyun + `/api/auth/{register,login,logout,password}`, `/api/me`, `/api/char`, `/api/act`, `/api/nufus`; `/api/pay/*` daima `pay-off` |
| `auth.mjs` | scrypt şifre, SHA-256 jeton özeti, 30 gün oturum, kaba kuvvet freni, şifre değişince tüm oturumlar düşer |
| `store-pg.mjs` | PostgreSQL deposu (MemoryStore ile birebir arayüz; iyimser sürüm, sabit kilit sırası, JSON metni bayt bayt) |
| `store-file.mjs` | Geliştirme deposu (atomik yazım; bozuk dosya ezilmez, `.bozuk-<zaman>` olarak ayrılır) |

```bash
cd sunucu && npm install                     # yalnız pg
node sunucu.mjs                              # dosya deposu, http://localhost:8080
DATABASE_URL=postgres://… PORT=8081 node sunucu.mjs   # PostgreSQL; aynı veritabanına birden çok örnek = çoklu sunucu
```
Sunucuda `env.dev=false` (dev.* işlemleri kurallarda reddedilir), `env.guard=true` (hile koruması), `env.rules/build` =
`shared/` özeti (güncellemede açık sekmeler `stale` kilidi alır). Kural reddi HTTP 200 + `{ok:false,code}`.

Test: `export DATABASE_URL=$(bash test/sunucu/pg-hazirla.sh); node --test test/sunucu/sunucu.test.mjs`
(iki sunucu örneği tek PostgreSQL'de: ad teklik, günlük ödülün 12 eşzamanlı istekte tek kez verilmesi, oturum devri,
derleme kilidi, dev/ödeme kapalı, şifre değişimi, kötü girdi). Tarayıcıyla: `PORT=8790 node test/tarayici/duman.js …`.

**Kapsam dışı / açık:** gerçek ödeme, yayın, TLS sonlandırma (ters vekilde), çok bölgeli yük testi, yönetici paneli.
Ad dizini yalnız açılışta (karakter yeniden adlandırma yok). Kaba kuvvet freni örnek başınadır (paylaşımlı değil).
