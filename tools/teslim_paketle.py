#!/usr/bin/env python3
# V51 teslim paketi: depodaki çalıştırılabilir kaynak, birbirinden BAĞIMSIZ açılabilen ZIP parçalarına (her biri < 30.000.000 bayt).
# İçerik: oyun-son/ (_tasarim hariç; yalnız _tasarim/araclar), sunucu/ (node_modules hariç), test/ (node_modules hariç), tools/, docs/,
# CLAUDE.md, README.md ve TESLIM_RAPORU.md. Her parçada kendi MANIFEST'i (SHA-256) ve tüm parçaların ortak MANIFEST_TUM.json'u bulunur.
# Kullanım: python3 -I tools/teslim_paketle.py <depo_kökü> <çıktı_klasörü>
import sys, os, zipfile, hashlib, json, time
KOK, CIK = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(CIK, exist_ok=True)
SINIR = 29_000_000  # 30.000.000 sınırının altında pay
DAHIL = ['oyun-son', 'sunucu', 'test', 'tools', 'docs', 'CLAUDE.md', 'README.md', 'TESLIM_RAPORU.md']
def atla(rel):
    p = rel.split('/')
    if 'node_modules' in p or p[-1] in ('.DS_Store',) or 'son-kosu' in p: return True
    if rel.startswith('oyun-son/_tasarim/') and not rel.startswith('oyun-son/_tasarim/araclar/'): return True
    return False
dosyalar = []
for d in DAHIL:
    a = os.path.join(KOK, d)
    if os.path.isfile(a): dosyalar.append(d); continue
    for r, _, fs in os.walk(a):
        for f in fs:
            rel = os.path.relpath(os.path.join(r, f), KOK).replace(os.sep, '/')
            if not atla(rel): dosyalar.append(rel)
dosyalar.sort()
sha = lambda p: hashlib.sha256(open(os.path.join(KOK, p), 'rb').read()).hexdigest()
tum = [{'yol': p, 'bayt': os.path.getsize(os.path.join(KOK, p)), 'sha256': sha(p)} for p in dosyalar]
# Parçalara böl: sıkıştırılmış boyutu tahmin etmek yerine gerçek ZIP'e ekleyip sınırı aşacaksa yeni parçaya geç
parcalar, cur = [], []
def boy(L):  # ham boyut üst sınırı (görseller zaten sıkıştırılmış; metinler küçülür)
    return sum(x['bayt'] for x in L)
for x in tum:
    if cur and boy(cur) + x['bayt'] > SINIR - 600_000: parcalar.append(cur); cur = []
    cur.append(x)
if cur: parcalar.append(cur)
N = len(parcalar); ozet = []
for i, L in enumerate(parcalar, 1):
    ad = f'KORANT_V51_TESLIM_{i:02d}of{N:02d}.zip'; yol = os.path.join(CIK, ad)
    with zipfile.ZipFile(yol, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for x in L: z.write(os.path.join(KOK, x['yol']), x['yol'])
        z.writestr('MANIFEST_PARCA.json', json.dumps({'parca': i, 'toplam_parca': N, 'dosyalar': L}, ensure_ascii=False, indent=1))
        z.writestr('MANIFEST_TUM.json', json.dumps({'olusturma': time.strftime('%Y-%m-%dT%H:%M:%S'), 'parca_sayisi': N, 'dosyalar': [dict(x, parca=j) for j, P in enumerate(parcalar, 1) for x in P]}, ensure_ascii=False))
        z.writestr('OKU.txt', f'Korant Online V51 teslimi, parça {i}/{N}. Parçalar bağımsız açılır; hepsini aynı klasöre açınca depo tamamlanır.\nDoğrulama: MANIFEST_TUM.json (SHA-256). Kurulum/test: TESLIM_RAPORU.md (1. parçada).\n')
    b = os.path.getsize(yol); assert b < 30_000_000, (ad, b); ozet.append((ad, b, len(L)))
for ad, b, n in ozet: print(f'{ad}\t{b:,} bayt\t{n} dosya')
print('toplam dosya', len(tum))
