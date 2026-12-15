import test from 'node:test'; import assert from 'node:assert/strict'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
import { createApp } from '../server/app.js'; import { PgRepository } from '../server/pg.js'; import { initialState, applyCommand } from '../core/ledger.js';
test('install files are served', async () => {
  const srv = createApp({ env: { APP_SECRET: 's' }, dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')) }); await new Promise(r => srv.listen(0, r)); const b = `http://localhost:${srv.address().port}`;
  for (const p of ['/sw.js', '/manifest.webmanifest', '/web/icons/icon-192-v2.png', '/web/icons/icon-512-v2.png', '/web/icons/apple-touch-icon-v2.png']) assert.equal((await fetch(b + p)).status, 200, p);
  const m = await (await fetch(b + '/manifest.webmanifest')).json(); assert.equal(m.display, 'standalone'); assert.ok(m.icons.length >= 2); srv.close(); });
test('every file the offline cache needs really exists (one missing file would break installing)', () => {
  const sw = fs.readFileSync('web/sw.js', 'utf8'), list = [...sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
  assert.ok(list.length > 10); for (const u of list) { const f = u === '/' ? 'web/index.html' : u === '/manifest.webmanifest' ? 'web/manifest.webmanifest' : u.slice(1); assert.ok(fs.existsSync(f), u + ' missing'); } });
test('Postgres storage keeps each shop separate (fake database)', async () => {
  const rows = new Map(), q = async (sql, p = []) => { if (/^SELECT state/.test(sql)) return { rows: rows.has(p[0]) ? [{ state: JSON.parse(rows.get(p[0])) }] : [] };
    if (/^INSERT/.test(sql)) { if (!rows.has(p[0])) rows.set(p[0], p[1]); return { rows: [] }; } if (/^UPDATE/.test(sql)) { rows.set(p[0], p[1]); return { rows: [] }; } return { rows: [] }; };
  const repo = new PgRepository({ query: q, connect: async () => ({ query: q, release() {} }) });
  assert.deepEqual((await repo.load('a')).udh, {}); const c = { id: 'x', ts: Date.now(), type: 'commit', actions: [{ type: 'udhaar', name: 'R', amt: 5 }] };
  await repo.mutate('a', async S => applyCommand(S, c)); assert.equal((await repo.load('a')).udh.R, 5); assert.deepEqual((await repo.load('b')).udh, {}); });
test('a missing file gives a clean 404 and the server keeps running', async () => {
  const srv = createApp({ env: { APP_SECRET: 's' }, dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')) }); await new Promise(r => srv.listen(0, r)); const b = `http://localhost:${srv.address().port}`;
  for (const p of ['/web/js/nope.js', '/core/nope.js', '/web/icons/nope.png']) assert.equal((await fetch(b + p)).status, 404, p);
  assert.equal((await fetch(b + '/api/health')).status, 200); srv.close(); });
