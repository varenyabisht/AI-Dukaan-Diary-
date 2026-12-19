// THE BRAIN: text in -> list of actions out. Pure function, no screen, no network, no storage.
// Actions: sale (one item, or several items on ONE total via `lines`) | missed | udhaar | settle | undo
import { ITEMS, W, PHRASES, FILL } from './lexicon.js';
import { foldNumbers, normDev } from './numbers.js';
const LET = '\\p{L}\\p{M}\\p{N}';
const ALLCUE = new Set(Object.values(W).flatMap(s => [...s]));
const STRICT = new Set(['each', 'per', 'har', 'प्रति', 'हर']);            // always means "per one"
const TITLES = new Set('ji जी sahab साहब bhai भाई bhaiya भैया didi दीदी'.split(' '));
const isN = t => typeof t === 'number', isI = t => t && typeof t === 'object';
const is = (t, k) => typeof t === 'string' && W[k].has(t);
const cap = s => s[0].toUpperCase() + s.slice(1);
const byFirst = new Map();
ITEMS.forEach(it => it.aliases.forEach(al => { (byFirst.get(al[0]) || byFirst.set(al[0], []).get(al[0])).push({ id: it.id, al }); }));
byFirst.forEach(v => v.sort((a, b) => b.al.length - a.al.length));

// ---- typo tolerance: "bhiaya", "doodhh", "butterr", "chaiye" -> the word we know (one letter off, or two letters swapped)
const near = (a, b) => { if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1) return false; let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i); };
const KNOWN = new Set([...ITEMS.flatMap(i => i.aliases.flat()), ...ALLCUE, ...FILL]);
const VOCAB = [...KNOWN].filter(w => /^[a-z]{5,}$/.test(w));
const fixTypo = w => { if (!/^[a-z]{5,}$/.test(w) || KNOWN.has(w)) return w; const hit = VOCAB.find(v => v[0] === w[0] && near(w, v)); return hit || w; };

function tokenize(sentence) {
  let s = normDev(sentence.toLowerCase()).replace(/[०-९]/g, c => '०१२३४५६७८९'.indexOf(c));
  s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2').replace(/(\d)([a-z\u0900-\u097f₹])/g, '$1 $2').replace(/([a-z\u0900-\u097f])(\d)/g, '$1 $2');   // "1,200" -> 1200 · "56rupees" -> "56 rupees"
  s = s.replace(/\b(?:don['’]?t|doesn['’]?t|didn['’]?t|can['’]?t|couldn['’]?t|won['’]?t|isn['’]?t|aren['’]?t)\b/g, ' not ');
  for (const [p, r] of PHRASES) s = s.replace(new RegExp(`(?<![${LET}])${p.replace(/ /g, '\\s+')}(?![${LET}])`, 'giu'), ` ${r} `);
  s = s.replace(/₹/g, ' ₹ ').replace(/,/g, ' , ').replace(/[^\p{L}\p{M}\p{N}₹.,]+/gu, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' ');
  const tk = foldNumbers(s.split(/\s+/).filter(Boolean)).map(t => typeof t === 'string' ? fixTypo(t) : t), out = [];
  for (let i = 0; i < tk.length; i++) {          // mark items (longest alias wins)
    const hit = typeof tk[i] === 'string' && (byFirst.get(tk[i]) || []).find(c => c.al.every((w, j) => tk[i + j] === w));
    if (hit) { out.push({ item: hit.id }); i += hit.al.length - 1; } else out.push(tk[i]);
  }
  return out;
}
const splitOn = (tk, pred) => { const out = []; let cur = []; tk.forEach(t => { if (pred(t)) { if (cur.length) out.push(cur); cur = []; } else cur.push(t); }); if (cur.length) out.push(cur); return out; };
const bare = c => c.some(isI) && c.every(t => isI(t) || (typeof t === 'string' && (FILL.has(t) || TITLES.has(t))));   // only item names, nothing said about them yet
// Breaks a sentence into small statements. "bread , doodh aur butter nahi hai" stays together (they share "nahi hai");
// "... 120 hue | 50 diye" and "... hai | 2 dedo" are cut apart.
function clausesOf(tk) {
  const pieces = splitOn(tk, t => is(t, 'conj') || t === ','), merged = [];
  for (let i = 0; i < pieces.length; i++) { let c = pieces[i]; while (i + 1 < pieces.length && (bare(c) || (c.some(t => is(t, 'tot')) && !c.some(isN) && pieces[i + 1].some(isN) && !pieces[i + 1].some(isI)))) { c = [...c, ...pieces[i + 1]]; i++; } merged.push(c); }
  const out = [];
  for (const c of merged) { let cur = [];
    c.forEach((t, j) => { cur.push(t); const rest = c.slice(j + 1);
      const giveEnd = (t === 'dedo' || t === 'dedijiye' || t === 'dijiye' || t === 'deejiye' || t === 'nikalo' || t === 'nikaal' || t === 'dena' || t === 'दीजिए' || ((t === 'do' || t === 'दो') && (c[j - 1] === 'de' || c[j - 1] === 'दे'))) && rest.some(x => isN(x) || isI(x) || is(x, 'tot'));
      const cut = giveEnd || t === 'hue' || t === 'hoye' || t === 'हुए' || t === 'diye' || t === 'दिए'
        || ((t === 'hai' || t === 'hain' || t === 'है' || t === 'हैं') && !cur.some(x => is(x, 'udh')) && rest.some(x => isN(x) || isI(x) || is(x, 'give')));
      if (cut && rest.length) { out.push(cur); cur = []; } });
    if (cur.length) out.push(cur); }
  for (let i = 0; i + 1 < out.length; i++) if (out[i].some(t => is(t, 'tot')) && !out[i].some(isN) && !out[i].some(isI) && out[i + 1].some(isN) && !out[i + 1].some(isI)) { out.splice(i, 2, [...out[i], ...out[i + 1]]); }
  return out;
}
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
  let amt = null, qty = null, unit = null, per = null, soft = false, strict = false; const rest = [];
  seg.forEach((t, i) => { if (!isN(t)) return; const nx = seg[i + 1], pv = seg[i - 1];
    if (is(nx, 'unit')) {
      if (/gram|gm|ग्राम/.test(nx)) { qty = t / 1000; unit = 'kg'; } else if (/dozen|darjan|दर्जन/.test(nx)) { qty = t * 12; unit = 'pcs'; }
      else { qty = t; unit = /kg|kilo|किलो/.test(nx) ? 'kg' : /lit|ltr|लीटर/.test(nx) ? 'L' : /pc|piece|नग/.test(nx) ? 'pcs' : 'pkt'; } }
    else if (is(nx, 'cur') || pv === '₹') { const c = is(nx, 'cur'), t1 = c ? seg[i + 2] : seg[i + 1], t2 = c ? seg[i + 3] : seg[i + 2];
      if (STRICT.has(t1) || is(t1, 'unit') || (is(t1, 'per') && is(t2, 'unit'))) { per = t; strict = true; } else amt = t; }   // "25 rupees ki" = total price
    else if (is(nx, 'per') && !is(pv, 'cur')) { per = t; soft = !STRICT.has(nx); strict = !soft; }
    else rest.push(t); });
  for (const n of rest) { if (amt === null && per === null && (n > 12 || qty !== null)) amt = n; else if (qty === null && n <= 12) qty = n; else if (amt === null && per === null) amt = n; }
  if (per !== null && amt === null) amt = (soft && qty !== null && !Number.isInteger(qty)) ? per : per * (qty ?? 1);
  return { amt, qty, unit, per, strictPer: strict };
}
const nameBefore = cl => { const i = cl.findIndex(t => t === 'ne' || t === 'ko' || t === 'ने' || t === 'को'); if (i < 1) return null;
  let j = i - 1; while (j >= 0 && TITLES.has(cl[j])) j--; const w = [];
  while (j >= 0 && w.length < 2 && typeof cl[j] === 'string' && !FILL.has(cl[j]) && !ALLCUE.has(cl[j]) && cl[j].length > 1) w.unshift(cap(cl[j--]));
  return w.length ? w.join(' ') : null; };
const declined = seg => { const at = set => seg.map((t, i) => is(t, set) ? i : -1).filter(i => i >= 0), n = at('neg'), w = [...at('want'), ...at('give')]; return n.some(a => w.some(b => Math.abs(a - b) <= 2)); };
const unavailable = (seg, itemSeen, hasNum) => { const h = k => seg.some(t => is(t, k)); return (h('neg') && h('has')) || h('oosw') || (h('neg') && itemSeen && !hasNum && !declined(seg)); };

export function parse(text, { lang = 'en', prices = {} } = {}) {
  const acts = [], seen = new Set(), quoted = {}, notes = []; let lastItem = null, cust = null, paid = 0, quoteFresh = null;
  const sales = () => acts.filter(a => a.type === 'sale' && a.amt != null), bill = () => sales().reduce((x, a) => x + a.amt, 0);
  const round2 = n => Math.round(n * 100) / 100, defName = lang === 'hi' ? 'ग्राहक' : 'Customer';
  const miss = (id, n = 1) => { if (id && !seen.has(id)) { seen.add(id); for (let i = 0; i < n; i++) acts.push({ type: 'missed', item: id }); } };
  const dropSale = id => { for (let i = acts.length - 1; i >= 0; i--) if (acts[i].type === 'sale' && acts[i].item === id) { acts.splice(i, 1); return; } };
  const pushSale = (lines, amt, extra = {}) => { const l0 = lines[0]; acts.push({ type: 'sale', item: l0.item, qty: l0.qty, unit: l0.unit, amt, ...(lines.length > 1 ? { lines, bundle: true } : {}), ...extra }); lastItem = lines[lines.length - 1].item || lastItem; };
  const unknownTail = () => { const l = acts[acts.length - 1]; return l && l.type === 'sale' && (l.amt == null || l.est); };
  /** Items whose price is still unknown + this clause's items, all sold for ONE total: "3 doodh 1 dahi liya 120 hue" -> one row */
  function mergeBundle(newLines, total) {
    const prior = []; while (unknownTail()) prior.unshift(acts.pop());
    const lines = [...prior.flatMap(p => p.lines || [{ item: p.item, qty: p.qty, unit: p.unit }]), ...newLines]; if (!lines.length) return;
    pushSale(lines, Math.max(0, round2(total - bill()))); }

  function shared(tk) { // "both bread and butter cost 100" -> ONE row, one total
    if (tk.some(t => is(t, 'neg') || is(t, 'ask') || is(t, 'paid') || is(t, 'undo') || is(t, 'oosw') || is(t, 'defer'))) return false;
    const ids = [...new Set(tk.filter(isI).map(t => t.item))]; if (ids.length < 2) return false;
    const idx = tk.map((t, i) => isN(t) ? i : -1).filter(i => i >= 0);
    const isAmt = i => tk[i] > 12 || is(tk[i + 1], 'cur') || tk[i - 1] === '₹' || tk[i - 1] === 'cost' || tk[i - 1] === 'costs' || tk[i - 1] === 'worth';
    const am = idx.filter(isAmt); if (am.length !== 1) return false;
    const ai = am[0], last = Math.max(...tk.map((t, i) => isI(t) ? i : -1)), small = idx.filter(i => i !== ai);
    const fi = tk.findIndex(isI), fn = tk.findIndex(isN), first = fn >= 0 && (fi < 0 || fn < fi), total = tk[ai];
    if (!(tk.some(t => is(t, 'cue')) || (ai > last && (!small.length || first)))) return false;   // "2 doodh 1 dahi 100 rupees": one amount at the end = one total
    const lines = ids.map(id => { const j = tk.findIndex(t => isI(t) && t.item === id); let k = first ? j - 1 : j + 1;
      while (is(tk[k], 'unit')) k += first ? -1 : 1; return { item: id, qty: isN(tk[k]) && k !== ai && tk[k] <= 12 ? tk[k] : 1, unit: 'pkt' }; });
    const who = nameBefore(tk); if (who) cust = who;
    if (tk.some(t => is(t, 'udh'))) { acts.push({ type: 'udhaar', name: cust || defName, amt: total }); return true; }
    pushSale(lines, total); return true;
  }

  function handle(seg) {
    const qf = quoteFresh; quoteFresh = null;
    const it = (seg.find(isI) || {}).item || null, nums = seg.filter(isN);
    const left = it ? [] : leftover(seg), has = k => seg.some(t => is(t, k)), a = amountsOf(seg);
    let item = it || left.join(' ') || null; if (it) lastItem = it;
    // "bhaiya 2 packet dedo": no item named -> it is the one we were just talking about
    if (!item && !left.length && (has('give') || has('want')) && a.qty != null && a.amt == null && lastItem) item = lastItem;
    if ((seg.includes('you') || seg.includes('u')) && has('has') && !has('neg')) return;      // "do you have brown bread" is a question
    const decl = declined(seg), oos = unavailable(seg, !!it, nums.length > 0);
    const abhi = seg.some((t, i) => (t === 'abhi' || t === 'अभी') && is(seg[i + 1], 'neg'));
    // "doodh 60 nahi 50": the number after "nahi" replaces the earlier one
    const ni = seg.findIndex((t, i) => is(t, 'neg') && isN(seg[i + 1]));
    if (ni >= 0 && !has('has') && !decl) { const v = seg[ni + 1], big = v > 12; for (let k = ni - 1; k >= 0; k--) if (isN(seg[k]) && (seg[k] > 12) === big) { seg = seg.filter((_, x) => x !== k && x !== ni); const na = amountsOf(seg); a.amt = na.amt; a.qty = na.qty; a.unit = na.unit; break; } }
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
    if (decl) { if (it) dropSale(it); return; }
    if (oos) { const k = item || lastItem; if (!item && k) dropSale(k); miss(k); return; }   // "...dena tha par nahi tha": the earlier request was not a sale
    // "ek packet 60 rupay ka hai": a price being told, not a sale. Remember it for when the packets are asked for.
    if (has('has') && !has('give') && !has('want') && !has('udh') && !has('tot') && a.amt != null) { const k = item || lastItem; if (k) { quoted[k] = round2(a.qty ? a.amt / a.qty : a.amt); quoteFresh = k; notes.push({ type: 'price', item: k, price: quoted[k] }); } return; }
    { const qi = item || lastItem; if (a.strictPer && a.qty == null && qi && !has('give') && !has('want') && !has('udh')) { quoted[qi] = round2(a.per); notes.push({ type: 'price', item: qi, price: quoted[qi] }); quoteFresh = qi; return; } }
    if (qf && it === qf && a.qty === 1 && a.amt == null && !has('give') && !has('want')) return;   // "14 ki hai ek maggi": "ek maggi" only says what the price is for
    if (abhi || has('defer')) return;
    if (!item && !nums.length) return;
    if (has('tot') && !item && nums.length) { const T = a.amt ?? a.qty; if (unknownTail()) mergeBundle([], T); else if (!sales().length) pushSale([{ item: '', qty: 1, unit: 'pkt' }], T); else notes.push({ type: 'total', said: T }); return; }
    if (!item && a.amt !== null) {
      if (unknownTail()) { const last = acts[acts.length - 1]; delete last.est;
        const perOne = a.per != null ? a.per : (a.qty === 1 && !a.unit ? a.amt : null);                       // "6 rupaye ka ek" / "40 rupaye kilo" = price of ONE
        if (perOne != null && !last.lines) last.amt = round2(perOne * last.qty);
        else { last.amt = a.amt; if (a.qty != null && !last.lines) { last.qty = a.qty; if (a.unit) last.unit = a.unit; } }
        return; }   // "doodh dedo | 2 packet 60 rupaye"   // "aadha kilo chini dedo, 25 rupees ki"
      if (lastItem && a.qty == null) { quoted[lastItem] = a.amt; return; }                                    // "14 ki." = the price of what we were discussing
      return; }
    if (!item && a.amt === null) return;
    if (item && a.amt === null && a.qty === null) { if (has('want') || !has('give')) { if (has('want')) miss(item); return; } }   // "doodh dedo" = one packet sold; "brown bread chahiye" = asked for
    const qty = a.qty ?? 1, unit = a.unit || 'pkt'; let amt = a.amt;
    if (amt !== null && has('tot') && nums.filter(n => n > 12).length < 2) { mergeBundle([{ item, qty, unit }], amt); return; }
    let est = false;
    if (amt === null) { if (quoted[item] != null) amt = round2(quoted[item] * qty); else if (prices[item] !== undefined) { amt = round2(prices[item] * qty); est = true; } }
    pushSale([{ item: item || '', qty, unit }], amt, est ? { est: true } : {});
  }

  for (const sentence of text.split(/[!?;।\n]+|\.(?!\d)/)) {
    const tk = tokenize(sentence); if (!tk.length) continue; if (shared(tk)) continue;
    for (const cl of clausesOf(tk)) {
      const who = nameBefore(cl); if (who) cust = who;
      const segs = segments(cl), ids = [...new Set(cl.filter(isI).map(t => t.item))], hasNum = cl.some(isN);
      // several items share one verdict: "bread aur butter nahi hai", "doodh dahi paneer khatam", "customer ne X aur Y maanga"
      if (ids.length >= 2 && !hasNum) {
        if (cl.some(t => is(t, 'ask'))) { ids.forEach(k => { dropSale(k); miss(k); }); continue; }
        if (declined(cl)) { ids.forEach(dropSale); continue; }
        if (unavailable(cl, true, false)) { ids.forEach(k => { dropSale(k); miss(k); }); lastItem = ids[ids.length - 1]; continue; } }
      if (cl.some(t => is(t, 'udh')) && !cl.some(t => is(t, 'neg')) && segs.filter(s => s.some(isI)).length >= 2) {   // "sharma ji ko 2 doodh 1 dahi udhaar"
        let total = 0, known = true;
        for (const s of segs) { const id = (s.find(isI) || {}).item; if (!id) continue; const a = amountsOf(s), v = a.amt ?? (prices[id] !== undefined ? prices[id] * (a.qty ?? 1) : null); if (v == null) known = false; else total += v; }
        acts.push({ type: 'udhaar', name: cust || leftover(cl).join(' ') || defName, amt: known ? round2(total) : null }); continue; }
      const itemSegs = segs.filter(s => s.some(isI));
      if (itemSegs.length >= 2 && cl.some(t => is(t, 'tot')) && !cl.some(t => is(t, 'neg'))) {   // "ramesh ne 3 doodh 1 dahi liya 120 hue" -> one row
        const as = segs.map(amountsOf), amts = as.map(x => x.amt).filter(x => x != null);
        if (amts.length === 1) { const lines = itemSegs.map(s => { const a = amountsOf(s); return { item: s.find(isI).item, qty: a.qty ?? 1, unit: a.unit || 'pkt' }; }); mergeBundle(lines, amts[0]); continue; } }
      segs.forEach(handle);
    }
  }
  // paid part of a bill and did not say "baaki udhaar": the rest is credit
  if (paid > 0 && cust && !acts.some(a => a.type === 'udhaar')) { const rem = bill() - paid; if (rem > 0) acts.push({ type: 'udhaar', name: cust, amt: round2(rem) }); }
  // a price said in this same sentence beats a guessed/remembered one
  for (const a of acts) { if (a.type !== 'sale' || a.lines || !a.item || (a.amt != null && !a.est)) continue;
    if (quoted[a.item] != null) { a.amt = round2(quoted[a.item] * a.qty); delete a.est; continue; }
    const src = acts.find(b => b !== a && b.type === 'sale' && !b.lines && b.item === a.item && b.amt != null && !b.est);
    if (src) { a.amt = round2(src.amt / src.qty * a.qty); delete a.est; } }
  acts.notes = notes;
  return acts;
}
export const ser = a => a.type === 'sale' ? `sale ${a.lines ? a.lines.map(l => l.item + 'x' + l.qty).join('+') : a.item + ' ' + a.qty} ${a.amt ?? '?'}` : a.type === 'missed' ? `missed ${a.item}` : a.type === 'udhaar' ? `udhaar ${a.name} ${a.amt ?? '?'}` : a.type === 'settle' ? `settle ${a.name} ${a.amt ?? 'all'}` : a.type;
