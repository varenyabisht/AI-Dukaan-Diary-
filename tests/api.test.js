import test from 'node:test'; import assert from 'node:assert/strict'; import os from 'node:os'; import path from 'node:path'; import fs from 'node:fs';
import { createApp } from '../server/app.js'; import { validateActions } from '../core/validate.js';
const aiReply = text => async () => ({ ok: true, json: async () => ({ content: [{ type: 'text', text }] }) });
async function boot(extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')), srv = createApp({ env: { APP_SECRET: 'test-secret', OTP_MODE: 'return', ANTHROPIC_API_KEY: 'k', ...extra.env }, dataDir: dir, fetchImpl: extra.fetchImpl });
  await new Promise(r => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}`;
  const call = async (p, m = 'GET', b, tok) => { const r = await fetch(base + p, { method: m, headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: b ? JSON.stringify(b) : undefined }); return [r.status, await r.json()]; };
  const login = async phone => { const [, o] = await call('/api/auth/request-otp', 'POST', { phone }); const [, v] = await call('/api/auth/verify', 'POST', { phone, code: o.devOtp }); return v.token; };
  return { srv, call, login };
}
test('login: protected routes need a token, wrong code fails', async () => {
  const { srv, call } = await boot();
  assert.equal((await call('/api/state'))[0], 401);
  const [, o] = await call('/api/auth/request-otp', 'POST', { phone: '9876543210' });
  assert.equal((await call('/api/auth/verify', 'POST', { phone: '9876543210', code: '000000' }))[0], 401);
  assert.equal((await call('/api/auth/verify', 'POST', { phone: '9876543210', code: o.devOtp }))[0], 200);
  assert.equal((await call('/api/auth/request-otp', 'POST', { phone: '12' }))[0], 400); srv.close(); });
test('data is stored per shop and survives, replays are ignored', async () => {
  const { srv, call, login } = await boot(); const A = await login('9876543210'), B = await login('9123456789');
  const c = { id: 'c1', ts: Date.now(), type: 'commit', actions: [{ type: 'udhaar', name: 'Ramesh', amt: 70 }] };
  await call('/api/commands', 'POST', { commands: [c] }, A); await call('/api/commands', 'POST', { commands: [c] }, A);
  assert.equal((await call('/api/state', 'GET', null, A))[1].udh.Ramesh, 70); assert.deepEqual((await call('/api/state', 'GET', null, B))[1].udh, {});
  assert.match((await call('/api/report?lang=en', 'GET', null, A))[1].para, /₹70 is pending/); srv.close(); });
test('understand: rules first, no AI call when rules work', async () => {
  let calls = 0; const { srv, call, login } = await boot({ fetchImpl: async () => { calls++; return aiReply('[]')(); } }); const T = await login('9876543210');
  const [, r] = await call('/api/understand', 'POST', { text: 'doodh 60 aur butter 200', lang: 'en' }, T); assert.equal(r.source, 'rules'); assert.equal(r.actions.length, 2); assert.equal(calls, 0); srv.close(); });
test('understand: AI fallback is validated', async () => {
  const { srv, call, login } = await boot({ fetchImpl: aiReply('```json\n[{"type":"sale","item":"curd","qty":5,"amt":null},{"type":"hack","x":1},{"type":"sale","item":"milk","qty":1,"amt":-5}]\n```') }); const T = await login('9876543210');
  const [, r] = await call('/api/understand', 'POST', { text: 'abhi nahi 5 dahi', lang: 'en' }, T);
  assert.equal(r.source, 'ai'); assert.equal(r.actions.length, 1); assert.equal(r.actions[0].item, 'curd'); srv.close(); });
test('AI off or failing -> falls back to rules, never crashes', async () => {
  const { srv, call, login } = await boot({ fetchImpl: async () => { throw new Error('down'); } }); const T = await login('9876543210');
  const [s, r] = await call('/api/understand', 'POST', { text: 'abhi nahi 5 dahi', lang: 'en' }, T); assert.equal(s, 200); assert.equal(r.source, 'rules'); srv.close(); });
test('validateActions rejects junk', () => { assert.deepEqual(validateActions('x'), []); assert.equal(validateActions([{ type: 'sale', item: 'milk', amt: 'abc' }]).length, 0); });
test('Gemini works as the free AI backup', async () => {
  let url = '';
  const { srv, call, login } = await boot({ env: { GEMINI_API_KEY: 'g', ANTHROPIC_API_KEY: '' }, fetchImpl: async u => { url = String(u); return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '[{"type":"sale","item":"curd","qty":5,"amt":null}]' }] } }] }) }; } });
  const T = await login('9876543210'); const [, r] = await call('/api/understand', 'POST', { text: 'abhi nahi 5 dahi', lang: 'en' }, T);
  assert.match(url, /generativelanguage\.googleapis\.com/); assert.equal(r.source, 'ai'); assert.equal(r.actions[0].item, 'curd'); srv.close(); });
