// PERMANENT STORAGE: Postgres (Neon). One row per shop. Same two methods as the file storage: load() and mutate().
import { initialState } from '../core/ledger.js';
export class PgRepository {
  constructor(pool) { this.pool = pool; }
  static async create(url) { const { default: pg } = await import('pg'); const r = new PgRepository((() => { const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10000, connectionTimeoutMillis: 10000 });
    pool.on('error', e => console.error('Database connection dropped (it will reconnect):', e.message)); return pool; })()); await r.init(); return r; }
  async init() { await this.pool.query('CREATE TABLE IF NOT EXISTS shops (id text PRIMARY KEY, state jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())'); }
  async load(shop) { const r = await this.pool.query('SELECT state FROM shops WHERE id=$1', [shop]); return r.rows[0]?.state || initialState(); }
  /** Locks the shop's row so two phones syncing at once can never overwrite each other. */
  async mutate(shop, fn) { const c = await this.pool.connect();
    try { await c.query('BEGIN'); await c.query('INSERT INTO shops (id, state) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING', [shop, JSON.stringify(initialState())]);
      const cur = await c.query('SELECT state FROM shops WHERE id=$1 FOR UPDATE', [shop]); const out = await fn(cur.rows[0].state);
      await c.query('UPDATE shops SET state=$2::jsonb, updated_at=now() WHERE id=$1', [shop, JSON.stringify(out.state)]); await c.query('COMMIT'); return out; }
    catch (e) { await c.query('ROLLBACK').catch(() => {}); throw e; } finally { c.release(); } }
}
