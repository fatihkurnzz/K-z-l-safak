// V51 F-001: yerel kayıt okunamadığında açılış kurtarma kartı. Bu kart karar verilmeden hiçbir akış eski kaydı ezmez
// (api.js yazım kilidi). Seçenekler: Yeniden dene (sayfayı yeniler) · Son yedekten yükle (varsa) · Kaydı dışa aktar
// (dosya + panoya kopya) · Yeni başla (iki adımlı onay; bozuk veri ayrı anahtarda kalır).
// Ayrıca: kota dolduğu için kayıt yazılamazsa bir kez görünür uyarı verir (dd-kayit-yazilamadi).
import { kayitSorunu, kayitHam, kayitKarar, K_WORLD } from './api.js';

const NEDEN = { bozuk: 'Kayıt dosyası bozulmuş görünüyor (yarım ya da hatalı veri).', surum: 'Kayıt, bu sürümün açamadığı eski bir biçimde.', yeni: 'Kayıt bu oyundan daha yeni bir sürümle yazılmış.' };
const indir = (ad, metin) => { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([metin], { type: 'application/json' })); a.download = ad; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); return true; } catch { return false; } };

/** Kayıt sorunu varsa kartı gösterir; oyuncu 'Yeni başla'yı onaylayınca çözülür (diğer seçenekler sayfayı yeniler). */
export function kayitKarti() {
  const S = kayitSorunu(); if (!S) return Promise.resolve(false);
  return new Promise(resolve => {
    const el = document.createElement('div'); el.id = 'kayit-kurtar'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kk-bas');
    let onay = 0, not = '';
    const ciz = () => {
      const guvende = S.anahtar !== K_WORLD;
      el.innerHTML = `<div class="kk-kutu">
        <h2 id="kk-bas">Kayıt okunamadı</h2>
        <p>${NEDEN[S.neden] || NEDEN.bozuk}</p>
        <p class="kk-alt">${guvende ? 'Eski verin silinmedi; ayrı bir yedek olarak bu cihazda saklandı.' : 'Cihazda yer olmadığı için ayrı yedek alınamadı; eski verin hâlâ asıl kayıtta duruyor. Önce dışa aktar.'}</p>
        ${not ? `<p class="kk-not">${not}</p>` : ''}
        <div class="kk-btn">
          <button type="button" class="btn" data-k="tekrar">Yeniden dene</button>
          ${S.yedek ? '<button type="button" class="btn" data-k="yedek">Son yedekten yükle</button>' : ''}
          <button type="button" class="btn" data-k="aktar">Kaydı dışa aktar</button>
          <button type="button" class="btn red tehlike" data-k="yeni">${onay ? (guvende ? 'Eminim, yeni başla' : 'Yedeksiz, yine de yeni başla') : 'Yeni başla'}</button>
        </div></div>`;
      el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => sec(b.dataset.k)));
      el.querySelector('[data-k="tekrar"]')?.focus();
    };
    const sec = k => {
      if (k === 'tekrar') return location.reload();
      if (k === 'yedek') { if (!kayitKarar('yedek')) { not = 'Yedek yüklenemedi.'; ciz(); } return; }
      if (k === 'aktar') {
        const ham = kayitHam(S.anahtar) || ''; const ad = `korant-kayit-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
        const d = indir(ad, ham); navigator.clipboard?.writeText(ham).catch(() => {});
        not = d ? `Kayıt “${ad}” olarak indirildi (${Math.round(ham.length / 1024)} KB); panoya da kopyalandı.` : 'İndirme açılamadı; kayıt panoya kopyalandı.';
        return ciz();
      }
      if (k === 'yeni') { if (!onay) { onay = 1; not = 'Yeni başlarsan bu cihazda boş bir kayıtla devam edilir.'; return ciz(); }
        if (kayitKarar('yeni', S.anahtar === K_WORLD)) { el.remove(); resolve(true); } }
    };
    ciz(); (document.getElementById('game') || document.body).appendChild(el);
  });
}
let uyarildi = false;
window.addEventListener('dd-kayit-yazilamadi', () => {
  if (uyarildi) return; uyarildi = true;
  import('./ui-core.js').then(C => C.toast('Kayıt yazılamadı: cihazda yer kalmadı. İlerlemen kaybolmasın diye tarayıcıda yer aç.')).catch(() => {});
});
