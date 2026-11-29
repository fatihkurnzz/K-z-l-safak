# Gömülü görsellerin alfa / zemin denetimi (gorsel_envanter.mjs'in çıkardığı resim/ klasörü).
# Kullanım: python3 -I test/envanter/gorsel_alfa.py <envanter_klasörü>
# Ölçütler (eski GPT teslim denetimi kuralı + kenar denetimi):
#   alfa_yok      : RGBA değil ya da alfa hep 255 (dikdörtgen zemin)
#   bos           : pikselin >%97'si tam şeffaf (görsel neredeyse boş/bozuk)
#   opak_kenar    : dış 2 px çerçevenin ortalama alfası > 0.5 (zemin kesilmemiş)
#   beyaz_hale    : yarı saydam kenar piksellerinin >%35'i çok açık (beyaz/gri matte kalıntısı)
#   kesik         : nesne tuval kenarına (üst/sol/sağ) 0 px değiyor (kırpılmış görünüm) — kahraman/yaratık/boss için
#   ayna_kopya    : iki farklı kimliğin görseli birbirinin yatay aynası (bayt farklı, piksel aynı)
import sys, os, json, hashlib
from PIL import Image, ImageOps
D = sys.argv[1]; R = os.path.join(D, 'resim')
out = []; ozet = {}
def tur(ad): return ad.split('__')[0]
hashes = {}
for f in sorted(os.listdir(R)):
    p = os.path.join(R, f); ad = f[:-5]
    try: im = Image.open(p); im.load()
    except Exception as e: out.append({'ad': ad, 'hata': 'acilamadi', 'ayrinti': str(e)}); continue
    w, h = im.size; kat = tur(ad)
    rec = {'ad': ad, 'w': w, 'h': h, 'mod': im.mode}
    if im.mode not in ('RGBA', 'LA'):
        if kat not in ('gorsel',):  # sahne/kapak görselleri opak olabilir
            out.append({**rec, 'hata': 'alfa_yok', 'ayrinti': 'RGBA değil (%s)' % im.mode})
        continue
    im = im.convert('RGBA'); a = im.getchannel('A'); px = list(a.getdata()); n = len(px)
    bos = sum(1 for v in px if v == 0) / n
    if min(px) == 255 and kat not in ('gorsel',): out.append({**rec, 'hata': 'alfa_yok', 'ayrinti': 'alfa kanalı var ama tümü opak'}); continue
    if bos > 0.97: out.append({**rec, 'hata': 'bos', 'ayrinti': 'şeffaf oran %.1f%%' % (bos * 100)})
    ring = [a.getpixel((x, y)) for x in range(w) for y in (0, 1, h - 1, h - 2)] + [a.getpixel((x, y)) for y in range(h) for x in (0, 1, w - 1, w - 2)]
    ro = sum(ring) / len(ring) / 255
    if ro > 0.5 and kat not in ('gorsel', 'esya', 'yetenek'): out.append({**rec, 'hata': 'opak_kenar', 'ayrinti': 'dış çerçeve ortalama alfa %.2f' % ro})
    rgb = im.convert('RGB'); semi = [(i) for i, v in enumerate(px) if 8 < v < 200]
    if len(semi) > 200:
        sample = semi[::max(1, len(semi) // 4000)]; cok_acik = 0
        for i in sample:
            r, g, b = rgb.getpixel((i % w, i // w))
            if r > 215 and g > 215 and b > 215: cok_acik += 1
        if cok_acik / len(sample) > 0.35: out.append({**rec, 'hata': 'beyaz_hale', 'ayrinti': 'yarı saydam kenarın %%%d\'i beyaz/açık gri' % round(cok_acik / len(sample) * 100)})
    if kat in ('kahraman', 'y1', 'y2', 'y3', 'y4', 'yb', 'p26', 'halk') and not ad.endswith('portre'):
        bb = a.point(lambda v: 255 if v > 24 else 0).getbbox()
        if bb:
            kenar = [k for k, c in (('üst', bb[1] == 0), ('sol', bb[0] == 0), ('sağ', bb[2] == w)) if c]
            if kenar: out.append({**rec, 'hata': 'kesik', 'ayrinti': 'nesne tuval kenarına değiyor: ' + ', '.join(kenar), 'bbox': bb})
    # ayna kopya karşılaştırması için küçük parmak izi
    t = im.resize((24, 24)); hashes.setdefault(kat, []).append((ad, hashlib.md5(t.tobytes()).hexdigest(), hashlib.md5(ImageOps.mirror(t).tobytes()).hexdigest()))
for kat, L in hashes.items():
    norm = {}; [norm.setdefault(hh, []).append(ad) for ad, hh, _ in L]
    for ad, hh, mh in L:
        if mh in norm and mh != hh:
            for b in norm[mh]:
                if ad < b: out.append({'ad': ad, 'hata': 'ayna_kopya', 'ayrinti': 'şununla piksel olarak ayna: ' + b})
        if len(norm.get(hh, [])) > 1 and norm[hh][0] == ad: out.append({'ad': ad, 'hata': 'ayni_piksel', 'ayrinti': 'aynı görüntü: ' + ', '.join(norm[hh][1:])})
for x in out: ozet[x['hata']] = ozet.get(x['hata'], 0) + 1
json.dump({'sayi': len(os.listdir(R)), 'ozet': ozet, 'bulgular': out}, open(os.path.join(D, 'alfa.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps({'sayi': len(os.listdir(R)), 'ozet': ozet}, ensure_ascii=False))
