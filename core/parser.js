// THE BRAIN: text in -> list of actions out. Pure function, no screen, no network, no storage.
// Actions: sale | missed | udhaar | settle | undo
import { ITEMS, W, PHRASES, FILL } from './lexicon.js';
import { foldNumbers } from './numbers.js';
const LET = '\\p{L}\\p{M}\\p{N}';
const ALLCUE = new Set(Object.values(W).flatMap(s => [...s]));
const STRICT = new Set(['each', 'per', 'har', 'प्रति', 'हर']);   // always means "per one"
const TITLES = new Set('ji जी sahab साहब bhai भाई bhaiya भैया didi दीदी'.split(' '));
const isN = t => typeof t === 'number', isI = t => t && typeof t === 'object';
const is = (t, k) => typeof t === 'string' && W[k].has(t);
const cap = s => s[0].toUpperCase() + s.slice(1);
const byFirst = new Map();
ITEMS.forEach(it => it.aliases.forEach(al => { (byFirst.get(al[0]) || byFirst.set(al[0], []).get(al[0])).push({ id: it.id, al }); }));
byFirst.forEach(v => v.sort((a, b) => b.al.length - a.al.length));

function tokenize(sentence) {
  let s = sentence.toLowerCase().replace(/[०-९]/g, c => '०१२३४५६७८९'.indexOf(c));
  for (const [p, r] of PHRASES) s = s.replace(new RegExp(`(?<![${LET}])${p.replace(/ /g, '\\s+')}(?![${LET}])`, 'giu'), ` ${r} `);
  s = s.replace(/₹/g, ' ₹ ').replace(/,/g, ' , ').replace(/[^\p{L}\p{M}\p{N}₹.,]+/gu, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' ');
  const tk = foldNumbers(s.split(/\s+/).filter(Boolean)), out = [];
  for (let i = 0; i < tk.length; i++) {          // mark items (longest alias wins)
    const hit = typeof tk[i] === 'string' && (byFirst.get(tk[i]) || []).find(c => c.al.every((w, j) => tk[i + j] === w));
    if (hit) { out.push({ item: hit.id }); i += hit.al.length - 1; } else out.push(tk[i]);
  }
  return out;
}
const splitOn = (tk, pred, keepEnd) => { const out = []; let cur = [];
  tk.forEach(t => { if (pred(t)) { if (keepEnd) cur.push(t); if (cur.length) out.push(cur); cur = []; } else cur.push(t); });
  if (cur.length) out.push(cur); return out; };
// "2 milk 1 curd" / "milk 60 butter 200" -> one segment per item
function segments(cl) {
  const fi = cl.findIndex(isI), fn = cl.findIndex(isN), first = fn >= 0 && (fi < 0 || fn < fi), out = []; let cur = [];
  cl.forEach((t, i) => {
    const hasI = cur.some(isI); let cut = false;
    if (first) { if (isN(t) && hasI) { let j = i + 1; while (j < cl.length && !isI(cl[j]) && !isN(cl[j])) j++; cut = j < cl.length && isI(cl[j]); } }
    else cut = isI(t) && hasI;
    if (cut) { out.push(cur); cur = []; } cur.push(t);
  });
  if (cur.length) out.push(cur); return out;
}
const leftover = seg => seg.filter(t => typeof t === 'string' && !FILL.has(t) && !ALLCUE.has(t) && t.length > 1 && t !== ',').slice(0, 2).map(cap);
function amountsOf(seg) {
  let amt = null, qty = null, unit = null, per = null, soft = false; const rest = [];
  seg.forEach((t, i) => { if (!isN(t)) return; const nx = seg[i + 1], pv = seg[i - 1];
    if (is(nx, 'unit')) { qty = t; unit = /kg|kilo|किलो/.test(nx) ? 'kg' : /lit|ltr|लीटर/.test(nx) ? 'L' : /pc|piece|नग/.test(nx) ? 'pcs' : 'pkt'; }
    else if (is(nx, 'cur') || pv === '₹') { const c = is(nx, 'cur'), t1 = c ? seg[i + 2] : seg[i + 1], t2 = c ? seg[i + 3] : seg[i + 2];
      if (STRICT.has(t1) || is(t1, 'unit') || (is(t1, 'per') && is(t2, 'unit'))) per = t; else amt = t; }   // "25 rupees ki" = total price
    else if (is(nx, 'per') && !is(pv, 'cur')) { per = t; soft = !STRICT.has(nx); }
    else rest.push(t); });
  for (const n of rest) { if (amt === null && per === null && (n > 12 || qty !== null)) amt = n; else if (qty === null && n <= 12) qty = n; else if (amt === null && per === null) amt = n; }
  if (per !== null && amt === null) amt = (soft && qty !== null && !Number.isInteger(qty)) ? per : per * (qty ?? 1);
  return { amt, qty, unit };
}
const nameBefore = cl => { const i = cl.findIndex(t => t === 'ne' || t === 'ko' || t === 'ने' || t === 'को'); if (i < 1) return null;
  let j = i - 1; while (j >= 0 && TITLES.has(cl[j])) j--; const q = j >= 0 ? cl[j] : null;
  return typeof q === 'string' && !FILL.has(q) && !ALLCUE.has(q) && q.length > 1 ? cap(q) : null; };

export function parse(text, { lang = 'en', prices = {} } = {}) {
  const acts = [], seen = new Set(); let lastItem = null, cust = null, paid = 0;
  const sales = () => acts.filter(a => a.type === 'sale' && a.amt != null), bill = () => sales().reduce((x, a) => x + a.amt, 0);
  const miss = (id, n = 1) => { if (id && !seen.has(id)) { seen.add(id); for (let i = 0; i < n; i++) acts.push({ type: 'missed', item: id }); } };
  const dropSale = id => { for (let i = acts.length - 1; i >= 0; i--) if (acts[i].type === 'sale' && acts[i].item === id) { acts.splice(i, 1); return; } };
  const round2 = n => Math.round(n * 100) / 100, defName = lang === 'hi' ? 'ग्राहक' : 'Customer';

  function shared(tk) { // "both bread and butter cost 100" -> split one price across items
    if (tk.some(t => is(t, 'neg') || is(t, 'ask') || is(t, 'paid') || is(t, 'undo') || is(t, 'oosw') || is(t, 'defer'))) return false;
    const ids = [...new Set(tk.filter(isI).map(t => t.item))]; if (ids.length < 2) return false;
    const idx = tk.map((t, i) => isN(t) ? i : -1).filter(i => i >= 0);
    const isAmt = i => tk[i] > 12 || is(tk[i + 1], 'cur') || tk[i - 1] === '₹' || tk[i - 1] === 'cost' || tk[i - 1] === 'costs' || tk[i - 1] === 'worth';
    const am = idx.filter(isAmt); if (am.length !== 1) return false;
    const ai = am[0], last = Math.max(...tk.map((t, i) => isI(t) ? i : -1)), small = idx.filter(i => i !== ai);
    if (!(tk.some(t => is(t, 'cue')) || (ai > last && !small.length))) return false;
    const fi = tk.findIndex(isI), fn = tk.findIndex(isN), first = fn >= 0 && (fi < 0 || fn < fn + 1 && fn < fi), total = tk[ai];
    const rows = ids.map(id => { const j = tk.findIndex(t => isI(t) && t.item === id); let k = first ? j - 1 : j + 1;
      while (is(tk[k], 'unit')) k += first ? -1 : 1; return { id, q: isN(tk[k]) && k !== ai && tk[k] <= 12 ? tk[k] : 1 }; });
    const known = rows.filter(r => prices[r.id] !== undefined), avg = known.length ? known.reduce((a, r) => a + prices[r.id], 0) / known.length : 1;
    const w = rows.map(r => (prices[r.id] ?? avg) * r.q), sum = w.reduce((a, b) => a + b, 0); let used = 0;
    const who = nameBefore(tk); if (who) cust = who;
    if (tk.some(t => is(t, 'udh'))) { acts.push({ type: 'udhaar', name: cust || defName, amt: total }); return true; }
    rows.forEach((r, i) => { const amt = i === rows.length - 1 ? total - used : Math.round(total * w[i] / sum); used += amt;
      acts.push({ type: 'sale', item: r.id, qty: r.q, unit: 'pkt', amt, split: true }); lastItem = r.id; });
    return true;
  }

  function handle(seg) {
    const it = (seg.find(isI) || {}).item || null, nums = seg.filter(isN);
    const left = it ? [] : leftover(seg), item = it || left.join(' ') || null; if (it) lastItem = it;
    const has = k => seg.some(t => is(t, k)), a = amountsOf(seg), at = (k, set) => seg.map((t, i) => is(t, set) ? i : -1).filter(i => i >= 0);
    const negI = at(0, 'neg'), wantI = [...at(0, 'want'), ...at(0, 'give')];
    const decl = negI.some(n => wantI.some(w => Math.abs(n - w) <= 2));
    const oos = (has('neg') && has('has')) || has('oosw') || (has('neg') && it && !nums.length && !decl);
    const abhi = seg.some((t, i) => (t === 'abhi' || t === 'अभी') && is(seg[i + 1], 'neg'));
    if (has('fix') && nums.length) { if (it) a.amt = nums[nums.length - 1]; else { const l = [...acts].reverse().find(x => x.type === 'sale' || x.type === 'udhaar'); if (l) l.amt = nums[nums.length - 1]; return; } }
    if (has('undo')) { acts.push({ type: 'undo' }); return; }
    if (has('paid') && (!has('udh') || seg.some(t => t === 'ne' || t === 'ने'))) { const nm = cust || leftover(seg)[0]; if (nm) { acts.push({ type: 'settle', name: nm, amt: a.amt ?? a.qty }); return; } }
    if (has('pnow') && nums.length && !it && !has('udh')) { const n = a.amt ?? a.qty; if (bill() > 0) paid += n; else if (cust) acts.push({ type: 'settle', name: cust, amt: n }); return; }
    if (has('udh') && !decl && !oos) {
      let amt = a.amt ?? (it ? null : a.qty);
      if (amt == null && has('rest') && bill() > 0) amt = Math.max(0, bill() - paid);
      if (amt == null && it && prices[it] !== undefined) amt = round2(prices[it] * (a.qty ?? 1));
      acts.push({ type: 'udhaar', name: cust || leftover(seg).join(' ') || defName, amt }); return; }
    if (has('ask')) { const k = item || lastItem; if (!item && k) dropSale(k); miss(k, Number.isInteger(a.qty) && a.qty >= 2 && a.qty <= 20 ? a.qty : 1); return; }
    if (decl) { if (it) for (let i = acts.length - 1; i >= 0; i--) if (acts[i].type === 'sale' && acts[i].item === it) { acts.splice(i, 1); break; } return; }
    if (oos) { const k = item || lastItem; if (!item && k) dropSale(k); miss(k); return; }   // "...dena tha par nahi tha": the earlier request was not a sale
    if (abhi || has('defer')) return;
    if (!item && !nums.length) return;
    if (has('tot') && !it && nums.length) { const T = a.amt ?? a.qty, nul = acts.find(x => x.type === 'sale' && x.amt == null);
      if (nul) nul.amt = Math.max(0, T - bill()); else if (!sales().length) acts.push({ type: 'sale', item: '', qty: 1, unit: 'pkt', amt: T }); return; }
    if (!item && a.amt !== null) { const last = acts[acts.length - 1]; if (last && last.type === 'sale' && (last.amt == null || last.est)) { last.amt = a.amt; delete last.est; return; } }
    if (!item && a.amt === null) return;
    if (item && a.amt === null && a.qty === null) { if (has('want') || has('give')) miss(item); return; }
    const qty = a.qty ?? 1; let amt = a.amt;
    if (amt !== null && has('tot') && sales().length) amt = Math.max(0, amt - bill());
    let est = false; if (amt === null && prices[item] !== undefined) { amt = round2(prices[item] * qty); est = true; }
    acts.push({ type: 'sale', item: item || '', qty, unit: a.unit || 'pkt', amt, ...(est ? { est: true } : {}) });
  }

  for (const sentence of text.split(/[!?;।\n]+|\.(?!\d)/)) {
    const tk = tokenize(sentence); if (!tk.length) continue; if (shared(tk)) continue;
    for (const cl0 of splitOn(tk, t => is(t, 'conj') || t === ',', false))
      for (const cl of splitOn(cl0, t => t === 'hue' || t === 'hoye' || t === 'हुए' || t === 'diye' || t === 'दिए', true)) {
        const who = nameBefore(cl); if (who) cust = who;
        const segs = segments(cl);
        if (cl.some(t => is(t, 'udh')) && !cl.some(t => is(t, 'neg')) && segs.filter(s => s.some(isI)).length >= 2) {   // "sharma ji ko 2 doodh 1 dahi udhaar"
          let total = 0, known = true;
          for (const s of segs) { const id = (s.find(isI) || {}).item; if (!id) continue; const a = amountsOf(s), v = a.amt ?? (prices[id] !== undefined ? prices[id] * (a.qty ?? 1) : null); if (v == null) known = false; else total += v; }
          acts.push({ type: 'udhaar', name: cust || leftover(cl).join(' ') || defName, amt: known ? round2(total) : null }); continue; }
        segs.forEach(handle);
      }
  }
  // A price said in this same sentence beats a guessed/remembered one: "2 packet doodh, 1 packet doodh 50 rupees" -> 2 packets = 100
  for (const a of acts) { if (a.type !== 'sale' || !a.item || (a.amt != null && !a.est)) continue;
    const src = acts.find(b => b !== a && b.type === 'sale' && b.item === a.item && b.amt != null && !b.est && !b.split);
    if (src) { a.amt = round2(src.amt / src.qty * a.qty); delete a.est; } }
  return acts;
}
export const ser = a => a.type === 'sale' ? `sale ${a.item} ${a.qty} ${a.amt ?? '?'}` : a.type === 'missed' ? `missed ${a.item}` : a.type === 'udhaar' ? `udhaar ${a.name} ${a.amt ?? '?'}` : a.type === 'settle' ? `settle ${a.name} ${a.amt ?? 'all'}` : a.type;
