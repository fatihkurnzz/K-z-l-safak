# V51 ses teslimleri → çalışma zamanı dosyaları (Opus teknik bağlama aracı, 29.11). ffmpeg (libopus + aac) gerekir.
# Kullanım: python3 -I v51-ses-hazirla.py <OGG_muzik_klasoru> <M4A_muzik_klasoru> <ORTAM_SFX_klasoru> <NPC_klasoru> <oyun-son>
# Çıktı (OTOMATİK, elle düzenleme):
#   audio/v51/muzik/<id>.ogg  Opus 32 kbps (kullanıcı kararı 29.11: müzik kalitesi düşürülür; mevcut 4 parçayla aynı oran)
#   audio/v51/muzik/<id>.m4a  AAC-LC 64 kbps (Opus çalamayan iOS için; mevcut MP3 yedeğiyle aynı oran)
#   audio/v51/amb/<id>.ogg|.m4a  OLDUĞU GİBİ kopya (yeniden kodlama yok; dikişsiz döngüler bozulmasın)
#   audio/v51/sfx.ogg|.m4a  48 tek seferlik ses tek dosyada (0,3 sn sessizlik aralıklı), Opus 96 kbps / AAC 128 kbps
#   audio/v51/npc-elentha.ogg|.m4a, npc-kragmir.ogg|.m4a  18'er replik, mono, Opus 64 kbps / AAC 96 kbps
#   js/ses-v51-harita.js  dosya listesi, süreler ve tek dosyadaki başlangıç/bitiş noktaları
# Neden tek dosya (sprite): yayın sürümü başına 511 dosya sınırı (CLAUDE.md); 96 SFX + 72 NPC dosyası yerine 6 dosya.
import sys, os, json, subprocess, hashlib, shutil, glob, tempfile, wave, array

MOGG, MM4A, AS, NPC, OUT = sys.argv[1:6]
A = os.path.join(OUT, 'audio', 'v51'); os.makedirs(os.path.join(A, 'muzik'), exist_ok=True); os.makedirs(os.path.join(A, 'amb'), exist_ok=True)
FF = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y']
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def sure(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode().strip())
rap = {'muzik': {}, 'amb': {}, 'sfx': {}, 'npc': {}}

# 1) Müzik
for f in sorted(glob.glob(os.path.join(MOGG, '*.ogg'))):
    i = os.path.basename(f)[:-4]; m = os.path.join(MM4A, i + '.m4a')
    o1, o2 = os.path.join(A, 'muzik', i + '.ogg'), os.path.join(A, 'muzik', i + '.m4a')
    subprocess.check_call(FF + ['-i', f, '-map_metadata', '-1', '-c:a', 'libopus', '-b:a', '32k', '-vbr', 'on', '-application', 'audio', o1])
    subprocess.check_call(FF + ['-i', m, '-map_metadata', '-1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', o2])
    rap['muzik'][i] = {'sure': round(sure(o1), 2), 'ogg': os.path.getsize(o1), 'm4a': os.path.getsize(o2), 'kaynak_ogg_sha256': sha(f), 'kaynak_m4a_sha256': sha(m)}

# 2) Ortam: kopya
for f in sorted(glob.glob(os.path.join(AS, 'audio', 'amb', 'ogg', '*.ogg'))):
    i = os.path.basename(f)[:-4]; m = os.path.join(AS, 'audio', 'amb', 'm4a', i + '.m4a')
    shutil.copyfile(f, os.path.join(A, 'amb', i + '.ogg')); shutil.copyfile(m, os.path.join(A, 'amb', i + '.m4a'))
    rap['amb'][i] = {'sure': round(sure(f), 2), 'ogg': os.path.getsize(f), 'm4a': os.path.getsize(m), 'ogg_sha256': sha(f), 'm4a_sha256': sha(m)}

# 3) Tek dosyalar (sprite): her kaynağı 48 kHz PCM'e aç, aralıklı tek zaman çizgisine diz, bir kez kodla
ARA = 0.3
def sprite(kaynaklar, ad, kanal, b_ogg, b_m4a, kume):
    tmp = tempfile.mkdtemp(); pcm = array.array('h'); sr = 48000; harita = {}
    pcm.extend([0] * int(sr * ARA * kanal))
    for i, f in kaynaklar:
        w = os.path.join(tmp, 'x.wav'); subprocess.check_call(FF + ['-i', f, '-ac', str(kanal), '-ar', str(sr), '-c:a', 'pcm_s16le', w])
        with wave.open(w) as W: d = array.array('h', W.readframes(W.getnframes()))
        bas = len(pcm) // kanal / sr; pcm.extend(d); son = len(pcm) // kanal / sr
        harita[i] = [round(bas, 4), round(son - bas, 4)]
        pcm.extend([0] * int(sr * ARA * kanal))
    w = os.path.join(tmp, 'tum.wav')
    with wave.open(w, 'wb') as W: W.setnchannels(kanal); W.setsampwidth(2); W.setframerate(sr); W.writeframes(pcm.tobytes())
    o1, o2 = os.path.join(A, ad + '.ogg'), os.path.join(A, ad + '.m4a')
    subprocess.check_call(FF + ['-i', w, '-c:a', 'libopus', '-b:a', b_ogg, o1])
    subprocess.check_call(FF + ['-i', w, '-c:a', 'aac', '-b:a', b_m4a, '-movflags', '+faststart', o2])
    shutil.rmtree(tmp)
    kume[ad] = {'ogg': os.path.getsize(o1), 'm4a': os.path.getsize(o2), 'sure': round(len(pcm) / kanal / sr, 2), 'parca': len(harita)}
    return harita

sfx = sorted((os.path.basename(f)[:-4], f) for f in glob.glob(os.path.join(AS, 'audio', 'sfx', 'ogg', '*.ogg')))
SFX = sprite(sfx, 'sfx', 2, '96k', '128k', rap['sfx'])
NP = {}
for h in ('elentha', 'kragmir'):
    k = sorted((os.path.basename(f)[:-4], f) for f in glob.glob(os.path.join(NPC, 'audio', 'npc', 'ogg', f'npc_{h}_*.ogg')))
    NP[h] = sprite(k, 'npc-' + h, 1, '64k', '96k', rap['npc'])
man = json.load(open(os.path.join(NPC, 'LICENSE_MANIFEST.json'), encoding='utf-8'))
METIN = {x['id']: x['turkish_text'] for x in man['lines']}

js = os.path.join(OUT, 'js', 'ses-v51-harita.js')
with open(js, 'w', encoding='utf-8') as fo:
    fo.write('// OTOMATİK (_tasarim/araclar/v51-ses-hazirla.py) — elle düzenleme. V51 ses dosyaları: süreler ve tek dosya noktaları [başlangıç sn, süre sn].\n')
    fo.write('export const MUZIK = ' + json.dumps({k: v['sure'] for k, v in rap['muzik'].items()}) + ';\n')
    fo.write('export const AMB = ' + json.dumps({k: v['sure'] for k, v in rap['amb'].items()}) + ';\n')
    fo.write('export const SFX = ' + json.dumps(SFX) + ';\n')
    fo.write('export const NPC = ' + json.dumps(NP) + ';\n')
    fo.write('export const NPC_METIN = ' + json.dumps(METIN, ensure_ascii=False) + ';\n')
json.dump(rap, open(os.path.join(OUT, '_tasarim', 'v51-teknik', 'ses_hazirla_raporu.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
top = sum(os.path.getsize(p) for p in glob.glob(os.path.join(A, '**', '*.*'), recursive=True))
print('muzik', len(rap['muzik']), 'amb', len(rap['amb']), 'sfx', len(SFX), 'npc', {h: len(v) for h, v in NP.items()}, 'dosya', len(glob.glob(os.path.join(A, '**', '*.*'), recursive=True)), 'toplam MB', round(top / 1e6, 2))
