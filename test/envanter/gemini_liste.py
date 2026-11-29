# envanter.json + alfa.json → Gemini üretim listesi (Markdown + JSON). Yalnız EKSİK/HATALI olanlar yazılır.
# Kullanım: python3 -I test/envanter/gemini_liste.py <envanter_klasörü> <oyun-son> <çıktı.md>
import sys, json, re, os
E, K, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
env = json.load(open(os.path.join(E, 'envanter.json'))); alfa = json.load(open(os.path.join(E, 'alfa.json')))
src = open(os.path.join(K, 'js/yaratik2d.js'), encoding='utf8').read()
# paket:tür → kimlikler (sırayla; ilk kimlik çizimin sahibi sayılır)
ters = {}
for pk, body in re.findall(r"\.\.\.Y\('(\w+)',\s*[`']([^`']*)[`']\)", src):
    for x in body.split():
        p = x.split(':'); ters.setdefault((pk, p[1]), []).append(p[0])
B = env['bulgular']; satir = []
def ekle(grup, id_, dosya, hata, olcu, ad=''): satir.append({'grup': grup, 'id': id_, 'ad': ad, 'dosya': dosya, 'hata': hata, 'olcu': olcu})
for x in B:
    if x['tur'] == 'eksik_poz': ekle('eksik_poz', x['id'], x['dosya'], x['hata'], x['olcu'], x.get('ad', ''))
    elif x['tur'] in ('eksik_yaratik', 'eksik_boss', 'eksik_karakter', 'eksik_esya', 'eksik_yetenek_simgesi', 'yanlis_baglanti'): ekle(x['tur'], x['id'], x['dosya'], x['hata'], x['olcu'], x.get('ad', ''))
    elif x['tur'] == 'gecici_tekrar':
        m = re.search(r'→ (\S+)$', x['dosya']); t = m.group(1) if m else ''
        pk = {'js/b2d-y1.js': 'y1', 'js/b2d-y2.js': 'y2', 'js/b2d-y3.js': 'y3', 'js/b2d-y4.js': 'y4', 'js/b2d-yb.js': 'yb'}.get(x['dosya'].split(' ')[0], '')
        sahip = (ters.get((pk, t)) or [None])[0]
        if x['id'] == sahip and 'renk çarpanı' not in x['hata']: continue  # çizimin asıl sahibi: eksik değil
        boyut = '448×448 RGBA WebP, 2 evre × (bekleme, saldırı, vurulma) + 128×128 portre' if x['olcu'].startswith('448') else '384×384 RGBA WebP × 3 poz (bekleme, saldırı, vurulma) + 128×128 RGBA portre'
        neden = ('kendi çizimi yok; "%s" çizimi renk çarpanıyla boyanarak kullanılıyor (sahibi: %s)' % (t, sahip)) if 'renk çarpanı' in x['hata'] else ('kendi çizimi yok; "%s" çizimi HİÇ DEĞİŞTİRİLMEDEN kullanılıyor (sahibi: %s)' % (t, sahip))
        if x['id'] == sahip: neden = 'çizim yalnız bu kimliğe ait ama renk çarpanıyla boyanıyor (P34-06 kimlik sapması nedeniyle yeni poz kabul edilmedi)'
        ekle('gecici_tekrar', x['id'], x['dosya'], neden, boyut, x.get('ad', ''))
# alfa: boss/kaptan portreleri opak (RGB) — sıradan yaratık portreleri şeffaf; yalnız yaratık/boss paketleri
for x in alfa['bulgular']:
    ad = x['ad']; pk = ad.split('__')[0]
    if x['hata'] == 'alfa_yok' and pk in ('y1', 'y2', 'y3', 'y4', 'yb', 'p26'):
        _, t, poz = ad.split('__'); ids = ters.get((pk, t), [])
        ekle('hatali_alfa', ','.join(ids) or t, {'p26': 'js/p26-savas-png.js'}.get(pk, 'js/b2d-%s.js' % pk) + ' → %s.%s' % (t, poz), 'portre alfa kanalsız (RGB, koyu dolu zemin); sıradan yaratık portreleri şeffaf kesim — çerçevede kare zemin görünüyor', '%d×%d → 128×128 RGBA WebP, şeffaf zemin' % (x['w'], x['h']))
    if x['hata'] == 'kesik':
        parts = ad.split('__'); ekle('kenar_kirpma', '/'.join(parts[1:3]) if parts[0] == 'kahraman' else ','.join(ters.get((parts[0], parts[1]), [parts[1]])), ('js/b2d-%s.js' % (parts[1] if parts[0] == 'kahraman' else parts[0])) + ' → ' + '.'.join(parts[-2:]), 'nesne tuval kenarına 0 px değiyor (%s): silah/pelerin ucu kesik görünebilir; 8 px iç boşluk gerekli' % x['ayrinti'].split(': ')[-1], '%d×%d RGBA WebP (aynı tuval, ayak çizgisi korunarak)' % (x['w'], x['h']))
json.dump(satir, open(OUT.replace('.md', '.json'), 'w'), ensure_ascii=False, indent=1)
BAS = {'eksik_karakter': 'Eksik karakter kimlikleri', 'eksik_yaratik': 'Eksik yaratık kimlikleri', 'eksik_boss': 'Eksik boss kimlikleri', 'eksik_esya': 'Eksik eşya ve ekipman ikonları', 'eksik_yetenek_simgesi': 'Eksik yetenek kartları',
       'eksik_poz': 'Eksik animasyon pozları', 'hatali_alfa': 'Hatalı alfa kanalları', 'yanlis_baglanti': 'Yanlış görsele bağlanan varlıklar', 'gecici_tekrar': 'Geçici veya tekrar kullanılan görseller', 'kenar_kirpma': 'Kenar kırpılması (düşük öncelik)'}
md = ['# Gemini üretim listesi — eksik ve hatalı 2B varlıklar (V51)', '',
      'Kaynak: `oyun-son/` (A01 sonrası) gömülü paketlerinin gerçek içeriği; araç `test/envanter/` (gorsel_envanter.mjs → gorsel_alfa.py → gemini_liste.py). Yalnız eksik/hatalı olanlar listelenir. 3B savaş kapsam dışı.', '',
      'Taranan: %d yaratık/boss kimliği, 16 kahraman seti × 7 poz, %d eşya tabanı, %d yetenek kartı, %d gömülü görsel.' % (env['mobSayisi'], env['esyaTaban'], env['yetenekKart'], alfa['sayi']), '']
for g, b in BAS.items():
    L = [s for s in satir if s['grup'] == g]
    md.append('## %s (%d)' % (b, len(L)))
    if not L: md += ['', 'Yok — eksik bulunmadı.', '']; continue
    md += ['', '| Kimlik | Ad | Dosya → anahtar | Hata | Gerekli görsel |', '|---|---|---|---|---|']
    for s in L: md.append('| `%s` | %s | `%s` | %s | %s |' % (s['id'], s['ad'], s['dosya'], s['hata'], s['olcu']))
    md.append('')
open(OUT, 'w').write('\n'.join(md)); print({g: sum(1 for s in satir if s['grup'] == g) for g in BAS})
