import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { parse, ser } from '../core/parser.js';
const corpus = JSON.parse(fs.readFileSync(new URL('./corpus.json', import.meta.url), 'utf8'));
const prices = { milk: 30, bread: 40 };
for (const [say, expect, extra] of corpus) test(say, () => assert.deepEqual(parse(say, { lang: 'en', prices: { ...prices, ...(extra || {}) } }).map(ser), expect));
