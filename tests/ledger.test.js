import test from 'node:test'; import assert from 'node:assert/strict';
import { initialState, applyCommand, pendTotal, todaySales, weekMissed } from '../core/ledger.js';
import { canUse } from '../core/plans.js'; import { buildReport } from '../core/report.js'; import { parse } from '../core/parser.js';
const cmd = o => ({ id: Math.random().toString(36), ts: Date.now(), ...o }), run = (S, o) => applyCommand(S, cmd(o)).state;
test('sale remembers price, udhaar and payment update the balance', () => {
  let S = run(initialState(), { type: 'commit', actions: [{ type: 'sale', item: 'milk', qty: 2, unit: 'pkt', amt: 60 }, { type: 'udhaar', name: 'Ramesh', amt: 100 }] });
  assert.equal(todaySales(S).length, 1); assert.equal(S.prices.milk, 30); assert.equal(pendTotal(S), 100);
  S = run(S, { type: 'pay', name: 'ramesh', amt: 40 }); assert.equal(pendTotal(S), 60); });
test('undo reverses udhaar and payments', () => {
  let S = run(initialState(), { type: 'commit', actions: [{ type: 'udhaar', name: 'A', amt: 50 }] });
  S = run(S, { type: 'commit', actions: [{ type: 'undo' }] }); assert.equal(pendTotal(S), 0); });
test('replaying the same command twice changes nothing (offline-safe)', () => {
  const c = cmd({ type: 'commit', actions: [{ type: 'udhaar', name: 'A', amt: 10 }] });
  let S = applyCommand(initialState(), c).state; S = applyCommand(S, c).state; assert.equal(pendTotal(S), 10); });
test('missed demand counts and "stocked" clears it', () => {
  let S = run(initialState(), { type: 'commit', actions: [{ type: 'missed', item: 'brown_bread' }, { type: 'missed', item: 'brown_bread' }] });
  assert.equal(weekMissed(S)[0][1], 2); S = run(S, { type: 'stock', item: 'brown_bread', ts: Date.now() + 1 }); assert.equal(weekMissed(S).length, 0); });
test('plan gates', () => { let S = initialState(); assert.equal(canUse(S, 'reportShare'), false); S = run(S, { type: 'setPlan', pro: true }); assert.equal(canUse(S, 'reportShare'), true); });
test('full flow: sentence -> actions -> ledger -> report', () => {
  let S = initialState(); const acts = parse('ramesh ne 3 doodh aur 1 dahi liya 120 hue 50 diye baaki udhaar', { prices: { milk: 30 } });
  S = run(S, { type: 'commit', actions: acts }); const r = buildReport(S, 'en');
  assert.match(r.para, /₹70 is pending as udhaar/); assert.ok(r.bullets.length >= 6); assert.match(buildReport(S, 'hi').para, /शुभ रात्रि/); });
