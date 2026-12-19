import test from 'node:test'; import assert from 'node:assert/strict'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
import * as V from '../web/js/views.js'; import { initialState, applyCommand } from '../core/ledger.js'; import { createApp } from '../server/app.js';
test('every screen renders in both languages with real data', () => {
  for (const lang of ['en', 'hi']) { let S = { ...initialState(), lang };
    S = applyCommand(S, { id: 'a', ts: Date.now(), type: 'commit', actions: [{ type: 'sale', item: 'milk', qty: 2, unit: 'pkt', amt: 60 }, { type: 'udhaar', name: 'Ramesh', amt: 90 }, { type: 'missed', item: 'brown_bread' }] }).state;
    const c = { S, ms: 'pause', pending: [{ type: 'sale', item: 'milk', qty: 3, unit: 'pkt', amt: 120, bundle: true, lines: [{ item: 'milk', qty: 3, unit: 'pkt' }, { item: 'curd', qty: 1, unit: 'pkt' }] }, { type: 'sale', item: 'bread', qty: 1, unit: 'pkt', amt: null, est: true }, { type: 'missed', item: 'x', source: 'ai' }], live: 'hi', notes: [{ type: 'total', said: 999 }], happyUntil: 0, planSel: 'free', auto: false, busy: false, step: 'phone', msg: '', tab: 0 };
    for (const f of ['home', 'udhaar', 'demand', 'report', 'plan', 'login', 'account']) assert.ok(V[f](c).length > 100, f); } });
test('server serves the app screens and blocks other files', async () => {
  const srv = createApp({ env: { APP_SECRET: 's' }, dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')) }); await new Promise(r => srv.listen(0, r)); const b = `http://localhost:${srv.address().port}`;
  for (const p of ['/', '/web/styles.css', '/web/js/main.js', '/core/parser.js']) assert.equal((await fetch(b + p)).status, 200, p);
  assert.notEqual((await fetch(b + '/server/app.js')).status, 200); assert.notEqual((await fetch(b + '/web/../.env')).status, 200); srv.close(); });
