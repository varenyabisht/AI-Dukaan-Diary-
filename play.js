// Type a sentence, see what the brain understands.   Run: npm run play
import readline from 'node:readline'; import { parse, ser } from './core/parser.js';
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: 'say> ' }); rl.prompt();
rl.on('line', l => { const r = parse(l, { lang: 'en', prices: { milk: 30, bread: 40 } }).map(ser); console.log(r.length ? r.map(x => '  → ' + x).join('\n') : '  → (nothing to log)'); rl.prompt(); });
