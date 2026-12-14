// STORAGE: one JSON document per shop, atomic writes, one write at a time.
// To move to Postgres/SQLite later, keep these 2 methods (load, mutate) and swap the inside.
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'; import path from 'node:path';
import { initialState } from '../core/ledger.js';
export class FileRepository {
  constructor(dir) { this.dir = dir; this.cache = new Map(); this.queue = Promise.resolve(); }
  file(shop) { return path.join(this.dir, shop + '.json'); }
  async load(shop) { if (this.cache.has(shop)) return this.cache.get(shop); let s; try { s = JSON.parse(await readFile(this.file(shop), 'utf8')); } catch { s = initialState(); } this.cache.set(shop, s); return s; }
  async save(shop, s) { this.cache.set(shop, s); await mkdir(this.dir, { recursive: true }); const f = this.file(shop), tmp = f + '.tmp'; await writeFile(tmp, JSON.stringify(s)); await rename(tmp, f); }
  mutate(shop, fn) { const run = async () => { const r = await fn(await this.load(shop)); await this.save(shop, r.state); return r; }; const p = this.queue.then(run); this.queue = p.catch(() => {}); return p; }
}
