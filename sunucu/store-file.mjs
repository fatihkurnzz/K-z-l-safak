// Geliştirme deposu: MemoryStore + JSON dosyasına atomik yazım (geçici dosya → fsync → rename). Tek sunucu içindir;
// çoklu sunucu için PgStore kullanılır. Bozuk dosya SESSİZCE EZİLMEZ: yanına .bozuk-<zaman> olarak taşınır, açılış durur.
import fs from 'node:fs'; import path from 'node:path';
import { MemoryStore } from '../oyun-son/shared/memstore.js';

export const FILE_V = 1;
export class FileStore extends MemoryStore {
  constructor(file) { super(); this.file = path.resolve(file); this.t = null; this.yaziyor = Promise.resolve(); }
  async init() {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    if (fs.existsSync(this.file)) {
      const raw = fs.readFileSync(this.file, 'utf8');
      let d; try { d = JSON.parse(raw); } catch { d = null; }
      if (!d || d.v !== FILE_V || !d.dump) {
        const yedek = this.file + '.bozuk-' + Date.now(); fs.renameSync(this.file, yedek);
        throw new Error(`Depo dosyası okunamadı ya da sürümü uyumsuz; dokunulmadı, ${yedek} olarak ayrıldı.`);
      }
      this.load(d.dump);
    }
    this.dirty = () => { clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 200); };
    return this;
  }
  flush() {
    clearTimeout(this.t); this.t = null;
    const body = JSON.stringify({ v: FILE_V, at: Date.now(), dump: this.dump() });
    const tmp = this.file + '.tmp';
    const fd = fs.openSync(tmp, 'w'); fs.writeSync(fd, body); fs.fsyncSync(fd); fs.closeSync(fd); fs.renameSync(tmp, this.file);
  }
  async close() { if (this.t) this.flush(); }
}
