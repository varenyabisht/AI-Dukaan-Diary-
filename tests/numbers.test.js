import test from 'node:test'; import assert from 'node:assert/strict';
import { foldNumbers, TABLE, normDev } from '../core/numbers.js';
test('every spelling of 1-99 (Roman and Devanagari) is understood', () => {
  for (const row of TABLE.split('\n')) { const [n, roman, dev] = row.split('|'); for (const w of [...roman.split(' '), ...dev.split(' ')]) assert.deepEqual(foldNumbers([w, 'rupaye']), [+n, 'rupaye'], `${w} should be ${n}`); } });
test('every number 1-999 spoken the Hindi way', () => {
  const first = n => TABLE.split('\n')[n - 1].split('|')[1].split(' ')[0];
  for (let n = 1; n <= 999; n++) { const h = Math.floor(n / 100), r = n % 100, parts = []; if (h) parts.push(h === 1 ? 'ek' : first(h), 'sau'); if (r) parts.push(first(r)); assert.equal(foldNumbers([...parts, 'rupaye'])[0], n, parts.join(' ')); } });
test('fractions, thousands and English', () => {
  const f = s => foldNumbers(s.split(' '))[0];
  assert.equal(f('dhai sau rupaye'), 250); assert.equal(f('dedh sau rupaye'), 150); assert.equal(f('sawa sau rupaye'), 125); assert.equal(f('sawa do sau rupaye'), 225); assert.equal(f('paune do sau rupaye'), 175); assert.equal(f('saadhe teen sau rupaye'), 350);
  assert.equal(f('ek hazaar do sau pachas rupaye'), 1250); assert.equal(f('dedh hazaar rupaye'), 1500); assert.equal(f('do lakh rupaye'), 200000);
  assert.equal(f('two hundred fifty rupees'), 250); assert.equal(f('one hundred twenty five rupees'), 125); assert.equal(f('forty five rupees'), 45);
  assert.equal(f('ढाई सौ रुपये'), 250); assert.equal(f('एक सौ पच्चीस रुपये'), 125); assert.equal(f('हज़ार रुपये'), 1000); });
test('"de do" is give, not 2; separate numbers stay separate', () => {
  assert.deepEqual(foldNumbers(['bread', 'de', 'do']), ['bread', 'de', 'do']); assert.deepEqual(foldNumbers(['2', 'milk', '1', 'curd']), [2, 'milk', 1, 'curd']); assert.deepEqual(foldNumbers(['100', '50']), [100, 50]); });
