// SAFETY NET for AI answers: the AI may only suggest; every action is checked before it reaches the ledger.
import { ITEMS, W } from './lexicon.js';
const TYPES = new Set(['sale', 'missed', 'udhaar', 'settle', 'undo']);
const num = v => v == null || v === '' ? null : (Number.isFinite(+v) && +v >= 0 && +v < 1e7 ? +v : undefined);
export function validateActions(x) {
  if (!Array.isArray(x)) return []; const out = [];
  for (const a of x.slice(0, 20)) {
    if (!a || !TYPES.has(a.type)) continue;
    const item = String(a.item ?? '').slice(0, 40), name = String(a.name ?? '').trim().slice(0, 40), amt = num(a.amt), qty = num(a.qty ?? 1);
    if (amt === undefined || qty === undefined) continue;
    if (a.type === 'sale') {
      const lines = Array.isArray(a.lines) ? a.lines.slice(0, 8).map(x => ({ item: String(x?.item ?? '').slice(0, 40), qty: num(x?.qty ?? 1) || 1, unit: 'pkt' })).filter(x => x.item) : [];
      if (lines.length > 1) out.push({ type: 'sale', item: lines[0].item, qty: lines[0].qty, unit: 'pkt', amt, lines, bundle: true, source: 'ai' });
      else out.push({ type: 'sale', item, qty: qty || 1, unit: 'pkt', amt, source: 'ai' }); }
    else if (a.type === 'missed' && item) out.push({ type: 'missed', item, source: 'ai' });
    else if ((a.type === 'udhaar' || a.type === 'settle') && name) out.push({ type: a.type, name, amt, source: 'ai' });
    else if (a.type === 'undo') out.push({ type: 'undo', source: 'ai' });
  }
  return out;
}
const CUES = new Set(Object.values(W).flatMap(s => [...s])), ALIASES = new Set(ITEMS.flatMap(i => i.aliases.flat()));
/** Is this sentence worth paying an AI for? (has a number, an item word or a ledger word) */
export const looksRelevant = text => /\d/.test(text) || text.toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).some(w => ALIASES.has(w) || CUES.has(w));
