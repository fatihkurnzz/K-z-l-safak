# V51 2B yaratık teslimleri → gömülü JS paketleri (WebP base64). Opus teknik bağlama aracı (29.11).
# Kullanım (cwd fark etmez):
#   python3 -I v51-b2d-gom.py <35_OZGUN_klasoru> <4EJDER_REV2_1_klasoru> <DUZELTME_FAZ1_klasoru> <oyun-son> <rapor.json>
# Yaptığı:
#  1) 39 özgün yaratık (35 + 4 ejder REV2.1) YENİ paketlere: js/b2d-o1.js … o4.js (bölge), js/b2d-ob.js (ejderler).
#     Anahtar = oyun kimliği (black_guard, gold_dragon …). Eski ortak çizim anahtarları (kul-muhafizi, dragon_lightning …)
#     DEĞİŞMEZ; başka türler onları kullanmaya devam eder. Bağlama js/yaratik2d.js YARATIK tablosunda yapılır.
#  2) 39 düzeltme dosyası MEVCUT paketlerde yalnız ilgili anahtar/poz alanına yazılır (portre alfa 18, kenar kırpma 5,
#     eksik poz 16). Paketin geri kalanı bayt düzeyinde aynı kalır (json gidiş-dönüş eşitliği önce denetlenir).
#     Altın ejderin eski dragon_lightning saldırı/vurulma düzeltmesi YAZILMAZ: gold_dragon artık REV2.1 özgün pozlarını
#     kullanıyor, dragon_lightning anahtarının başka tüketicisi yok (öncelik REV2.1; rapora "tuketici_yok" yazılır).
#  3) Zemin: her poz yalnız DİKEY KAYDIRMA ile (yeniden örnekleme yok) eski standarda oturtulur: 384 tuvalde ayak alttan
#     18 px, 448 tuvalde 21 px (OLCU.mob/boss taban = 48/1024). Üstte yer yoksa kaydırma o kadar yapılır.
# Kodlama mevcut G3 hattıyla aynı: WebP q78, alpha_quality 85, method 6.
import sys, os, io, json, base64, hashlib, glob
from PIL import Image

OZ, EJ, DZ, OUT, RAPOR = sys.argv[1:6]
Q = dict(quality=78, method=6, alpha_quality=85)
BOLGE = {  # özgün yaratık → paket (eski YARATIK tablosundaki bölgesiyle aynı)
  'o1': 'lycan loup_garou',
  'o2': 'man_eating_tarantula',
  'o3': 'machairodus troll_shaman troll_witch_doctor half_troll_warrior troll_captain half_troll_captain centaur_sniper twin_ape stegodon',
  'o4': 'specter phantom shadow red_ghost wandering_spectre shadow_spectre mana_spectre mage_ghost wandering_knight_ghost dark_soldier '
        'black_guard doom_soldier shade_knight shadow_knight dread_knight doom_knight revenge_knight death_wizard screamer lamentation '
        'death_mare dread_mare nightmare',
  'ob': 'red_dragon_hatchling red_dragon bone_dragon gold_dragon',
}
sha = lambda b: hashlib.sha256(b if isinstance(b, bytes) else b.encode()).hexdigest()
rap = {'paketler': {}, 'duzeltmeler': [], 'zemin': [], 'atlanan': []}


def zemin(im, hedef):
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); bb = a.getbbox()
    if not bb: return im, 0
    alt = im.size[1] - bb[3]; d = alt - hedef  # >0: aşağı kaydır, <0: yukarı kaydır
    if d < 0: d = -min(-d, bb[1])  # üstte yer kadar
    if d == 0: return im, 0
    yeni = Image.new('RGBA', im.size, (0, 0, 0, 0)); yeni.paste(im, (0, d)); return yeni, d


def kod(yol, poz=True, etiket=''):
    im = Image.open(yol).convert('RGBA')
    if poz and 'portre' not in os.path.basename(yol):
        W = im.size[0]; hedef = {384: 18, 448: 21}.get(W)
        if hedef is not None and im.size[0] == im.size[1]:
            im, d = zemin(im, hedef)
            if d: rap['zemin'].append({'dosya': etiket or os.path.basename(yol), 'kaydirma_px': d})
    b = io.BytesIO(); im.save(b, 'WEBP', **Q); return base64.b64encode(b.getvalue()).decode(), im.size


def oku(js):
    s = open(js, encoding='utf-8').read(); i, k = s.index('{'), s.rindex('}') + 1; body = s[i:k]
    j = json.loads(body); sep = (',', ':') if json.dumps(j, separators=(',', ':')) == body else None
    if sep is None and json.dumps(j) != body: raise SystemExit('GİDİŞ-DÖNÜŞ EŞİT DEĞİL: ' + js)
    return s[:i], j, s[k:], sep


def yaz(js, bas, j, son, sep):
    body = json.dumps(j, separators=sep) if sep else json.dumps(j)
    open(js, 'w', encoding='utf-8').write(bas + body + son)


# 1) Özgün paketler
for pk, ids in BOLGE.items():
    veri = {}
    for t in ids.split():
        src = EJ if pk == 'ob' else OZ
        d = os.path.join(src, t); dosyalar = sorted(glob.glob(os.path.join(d, f'{t}__*.webp')))
        if not dosyalar: raise SystemExit('YOK ' + t)
        e = {'boss': 1} if pk == 'ob' else {}
        for f in dosyalar:
            p = os.path.basename(f)[len(t) + 2:-5]
            e[p], _ = kod(f, etiket=f'{t}/{p}')
        need = {'bekleme', 'saldiri', 'vurulma', 'portre'} | ({'bekleme2', 'saldiri2', 'vurulma2'} if pk == 'ob' else set())
        eks = need - set(e)
        if eks: raise SystemExit(f'EKSİK POZ {t} {eks}')
        veri[t] = e
    yol = os.path.join(OUT, 'js', f'b2d-{pk}.js')
    with open(yol, 'w', encoding='utf-8') as fo:
        fo.write('// OTOMATİK (_tasarim/araclar/v51-b2d-gom.py) — elle düzenleme. V51 özgün yaratık çizimleri (Gemini; renk çarpanı yok). '
                 + ('4 ejder REV2.1: 2 evre × 3 poz + portre, 448' if pk == 'ob' else '3 poz + portre, 384') + '\n')
        fo.write('export const B = ' + json.dumps(veri, separators=(',', ':')) + ';\n')
    rap['paketler'][pk] = {'dosya': f'js/b2d-{pk}.js', 'bayt': os.path.getsize(yol), 'sha256': sha(open(yol, 'rb').read()), 'turler': sorted(veri)}

# 2) Düzeltmeler (mevcut paketler)
man = json.load(open(os.path.join(DZ, 'MANIFEST_V51_OPUS_2D_FAZ1.json'), encoding='utf-8'))
P26 = {'kadim': 'boss_kadim', 'kul-lordu': 'boss_kul_lordu'}
acik = {}
for kat, liste in man['items'].items():
    for x in liste:
        js, hedef = [s.strip() for s in x['source_js'].split('->')]
        anahtar, poz = hedef.rsplit('.', 1)
        if anahtar == 'dragon_lightning':
            rap['atlanan'].append({'dosya': x['file'], 'neden': 'tuketici_yok: gold_dragon REV2.1 özgün pozlarını kullanıyor (öncelik REV2.1)'}); continue
        f = os.path.join(DZ, x['file'])
        if sha(open(f, 'rb').read()) != x['sha256']: raise SystemExit('SHA UYMAZ ' + f)
        yol = os.path.join(OUT, js)
        if yol not in acik: acik[yol] = oku(yol)
        bas, j, son, sep = acik[yol]
        if js.endswith('p26-savas-png.js'):
            k = P26[anahtar] + ('_p' if poz == 'portre' else '_' + poz)
            eski = j.get(k)
            j[k], boyut = kod(f, etiket=f'{anahtar}/{poz}')
            alan = k
        else:
            e = j[anahtar]; eski = e.get(poz)
            if eski:  # boyut eşliği: düzeltme aynı tuval ölçüsünde olmalı
                w = Image.open(io.BytesIO(base64.b64decode(eski))).size
                if w != tuple(x['size']): raise SystemExit(f'BOYUT {anahtar}.{poz} {w} != {x["size"]}')
            e[poz], boyut = kod(f, etiket=f'{anahtar}/{poz}')
            alan = f'{anahtar}.{poz}'
        rap['duzeltmeler'].append({'kategori': kat, 'oyun_id': x['id'], 'js': js, 'alan': alan, 'eski_sha256': sha(eski) if eski else None,
                                    'yeni_sha256': sha(j[alan] if '.' not in alan else j[anahtar][poz]), 'kaynak_sha256': x['sha256'], 'boyut': list(boyut)})
for yol, (bas, j, son, sep) in acik.items():
    yaz(yol, bas, j, son, sep)
os.makedirs(os.path.dirname(RAPOR), exist_ok=True)
json.dump(rap, open(RAPOR, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('paket', {k: (v['bayt'] // 1024, len(v['turler'])) for k, v in rap['paketler'].items()}, 'duzeltme', len(rap['duzeltmeler']),
      'atlanan', len(rap['atlanan']), 'zemin', len(rap['zemin']))
