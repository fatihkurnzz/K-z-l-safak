// V51 (Opus bağlama, 29.11): 36 Türkçe NPC repliği (2 halk × 6 kişi × karşılama/onay/veda) gerçek tetikleyicilere bağlı.
// Dosyalar: audio/v51/npc-elentha|npc-kragmir (.ogg Opus / .m4a AAC), noktalar js/ses-v51-harita.js (v51-ses-hazirla.py).
// Kurallar: yalnız oyun dili Türkçeyken (replikler Türkçe; EN'de dil bütünlüğü) · aynı anda tek replik (yenisi eskisini susturur) ·
// karşılama aynı kişi için 120 sn'de bir · onay 8 sn'de bir · veda yalnız o ziyarette karşılama çaldıysa ve pencere kapanınca ·
// ses kapalıysa ya da Arayüz kanalı kısıksa çalmaz (audio.js playFile) · kapatma: localStorage dd_npcses='0' ya da ?npcses=0.
// Mekanik yok: yalnız arayüz olaylarını dinler (ACT.building, ACT.quests, işlem sonuçları, pencere kapanışı).
import { ACT, hooks } from './ui-core.js';
import { S, taps } from './api.js';
import { lang } from './i18n.js';
import { playFile, filesOn } from './audio.js';
import { NPC, NPC_METIN } from './ses-v51-harita.js';

const KAPALI = (() => { try { return /[?&]npcses=0/.test(location.search) || localStorage.getItem('dd_npcses') === '0'; } catch { return false; } })();
// Bina kimliği → kişi (ui-hub.js HUB/CARSI/CARSI2/KLAN listeleri)
export const BINA_KISI = { tuccar: 'tuccar', c_silah: 'tuccar', c_zirh: 'tuccar', c_taki: 'tuccar', c_sarf: 'tuccar', anvil: 'demirci', han: 'han_sahibi',
  gate: 'muhafiz', clanhq: 'klan_yetkilisi', k_salon: 'klan_yetkilisi', k_hq: 'klan_yetkilisi' };
// Başarılı işlem → onay repliği (yalnız o kişinin penceresi açıkken)
export const ISLEM_KISI = { 'shop.buy': 'tuccar', 'item.sell': 'tuccar', 'anvil.craft': 'demirci', 'anvil.reforge': 'demirci', 'han.drink': 'han_sahibi',
  'quest.claim': 'gorev_veren', 'weekly.claim': 'gorev_veren', 'quest.bonus': 'gorev_veren', 'clan.donate': 'klan_yetkilisi', 'clan.claim': 'klan_yetkilisi',
  'clan.quest': 'klan_yetkilisi', 'battle.start': 'muhafiz' };
const halk = () => (S?.faction === 'sancak' ? 'elentha' : S?.faction === 'ocak' ? 'kragmir' : null);
const acik = () => !KAPALI && filesOn() && lang() === 'tr' && !!halk();
const son = new Map(); let ziyaret = null; // { kisi, at, selam }
export const npcDurum = () => ({ acik: acik(), ziyaret: ziyaret && { ...ziyaret }, son: Object.fromEntries(son) });
/** Saf seçim (test edilir): bu an çalınacak replik kimliği ya da null. t: ms. */
export function secReplik(h, kisi, cue, t, gecmis = son) {
  if (!h || !kisi || !NPC[h]?.[`npc_${h}_${kisi}_${cue}`]) return null;
  const k = `${h}:${kisi}:${cue}`, bekle = cue === 'karsilama' ? 120000 : cue === 'onay' ? 8000 : 4000;
  if (t - (gecmis.get(k) ?? -1e12) < bekle) return null;
  return `npc_${h}_${kisi}_${cue}`;
}
function cal(kisi, cue) {
  if (!acik()) return null;
  const h = halk(), id = secReplik(h, kisi, cue, performance.now()); if (!id) return null;
  son.set(`${h}:${kisi}:${cue}`, performance.now());
  const [b, d] = NPC[h][id];
  playFile(`audio/v51/npc-${h}#${b},${d}`, { bus: 'ui', gain: 0.95, tekil: 'npc', metin: NPC_METIN[id] || '' });
  return id;
}
function gir(kisi) { ziyaret = { kisi, at: performance.now(), selam: !!cal(kisi, 'karsilama') }; }
function cik() { const z = ziyaret; ziyaret = null; if (z?.selam && performance.now() - z.at > 1500) cal(z.kisi, 'veda'); }
// Binalar: ui-ses.js'teki tek ACT.building sarmalayıcısından (ikinci sarmalayıcı, sonradan yeniden tanımlamada ses kancasını düşürürdü)
hooks.npcBina = id => { const k = BINA_KISI[id]; if (k) queueMicrotask(() => gir(k)); }; // ui-ses.js ACT.building sarmalayıcısı çağırır
{
  let fn = ACT.quests;
  const sar = (...a) => { const r = fn?.(...a); queueMicrotask(() => gir('gorev_veren')); return r; };
  Object.defineProperty(ACT, 'quests', { configurable: true, enumerable: true, get: () => sar, set: f => { fn = f; } });
}
taps.add((type, payload, p) => {
  const k = ISLEM_KISI[type]; if (!k) return;
  p.then(r => { if (r && ziyaret?.kisi === k && (type !== 'anvil.reforge' || r.ok !== false)) cal(k, 'onay'); if (type === 'battle.start') ziyaret = null; }, () => { }).catch(() => { }); // savaşa girerken ziyaret biter (veda çalmaz)
});
// Pencere / modal kapanınca veda. Önceki kancalar korunur (ui-ses.js ses kancası).
{
  const once = hooks.sfx;
  hooks.sfx = (kind, a) => { once?.(kind, a); if ((kind === 'winClose' && a !== true) || kind === 'modalClose') queueMicrotask(() => { const w = document.getElementById('win'), m = document.getElementById('modal'); if ((!w || w.hidden) && (!m || m.hidden)) cik(); }); };
}
window.DD_NPCSES = { npcDurum, cal };
