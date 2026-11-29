// Statik import/export bağlama denetimi: her modül V8'in kendi ESM bağlayıcısıyla (vm.SourceTextModule.link)
// BAĞLANIR ama ÇALIŞTIRILMAZ. Eksik dosya veya dışa aktarılmamış ad = hata. Tarayıcı modülleri de güvenle denetlenir.
// Kullanım: node --experimental-vm-modules test/statik/importlar.mjs oyun-son
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const KOK = path.resolve(process.argv[2] || 'oyun-son');
const dosyalar = []; const gez = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/^(vendor|_tasarim|models|img|audio|video|fonts|sahneler|interiors)$/.test(e.name)) gez(p); } else if (/\.js$/.test(e.name)) dosyalar.push(p); } };
gez(path.join(KOK, 'js')); gez(path.join(KOK, 'shared'));
const ctx = vm.createContext({}); const onbellek = new Map(); const hatalar = [];
const modul = f => { if (onbellek.has(f)) return onbellek.get(f);
  const m = new vm.SourceTextModule(fs.readFileSync(f, 'utf8'), { identifier: f, context: ctx }); onbellek.set(f, m); return m; };
const coz = (spec, ref) => { if (/^(\.|\/)/.test(spec)) return spec.startsWith('/') ? path.join(KOK, spec) : path.resolve(path.dirname(ref.identifier), spec); return null; };
let n = 0;
for (const f of dosyalar) { n++;
  try { const m = modul(f); if (m.status !== 'unlinked') continue;
    await m.link((spec, ref) => { const h = coz(spec, ref); if (!h) return new vm.SyntheticModule([], () => {}, { context: ctx }); // çıplak belirteç (three vb.) atlanır
      if (!fs.existsSync(h)) throw new Error('EKSİK DOSYA ' + spec); return modul(h); });
  } catch (e) { hatalar.push(path.relative(KOK, f) + ': ' + e.message.split('\n')[0]); } }
const tekil = [...new Set(hatalar)]; tekil.forEach(x => console.log(x));
console.log(JSON.stringify({ modul: n, hata: tekil.length }));
process.exit(tekil.length ? 1 : 0);
