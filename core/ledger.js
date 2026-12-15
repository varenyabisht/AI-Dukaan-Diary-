// THE LEDGER RULES: every change to the shop's books is a "command". Pure functions, no screen/network/storage.
export const initialState = () => ({ lang: 'en', log: [], udh: {}, prices: {}, stocked: {}, pro: false, seen: [] });
export const day0 = (o = 0, now = Date.now()) => { const d = new Date(now); d.setHours(0, 0, 0, 0); return +d - o * 864e5; };
export const todaySales = S => S.log.filter(e => e.type === 'sale' && e.ts >= day0());
export const pendTotal = S => Object.values(S.udh).reduce((a, b) => a + b, 0);
export function weekMissed(S) { const m = {}, w = Date.now() - 7 * 864e5;
  S.log.filter(e => e.type === 'missed' && e.ts >= w && !(S.stocked[e.item] >= e.ts)).forEach(e => m[e.item] = (m[e.item] || 0) + 1);
  return Object.entries(m).sort((a, b) => b[1] - a[1]); }
export const ready = list => list.every(a => (a.type !== 'sale' && a.type !== 'udhaar') || (a.amt != null && !isNaN(a.amt)));
function undoLast(S) { const e = S.log.shift(); if (!e) return false;
  if (e.type === 'udhaar') { S.udh[e.name] = (S.udh[e.name] || 0) - e.amt; if (S.udh[e.name] <= 0) delete S.udh[e.name]; }
  if (e.type === 'settle') S.udh[e.name] = (S.udh[e.name] || 0) + e.amt;
  return true; }
function applyAction(S, a, ts, id) {
  if (a.type === 'undo') return undoLast(S) ? 1 : 0;
  if (a.type === 'sale') { if (a.amt == null || isNaN(a.amt)) return 0; const e = { id, ts, type: 'sale', item: a.item, qty: a.qty, unit: a.unit, amt: +a.amt };
    if (a.lines && a.lines.length > 1) e.lines = a.lines.map(l => ({ item: l.item, qty: l.qty, unit: l.unit }));   // several items sold for one total
    S.log.unshift(e); if (a.item && !e.lines) S.prices[a.item] = +a.amt / (a.qty || 1); return 1; }
  if (a.type === 'missed') { S.log.unshift({ id, ts, type: 'missed', item: a.item }); return 1; }
  if (a.type === 'udhaar') { if (a.amt == null || isNaN(a.amt)) return 0; S.udh[a.name] = (S.udh[a.name] || 0) + +a.amt; S.log.unshift({ id, ts, type: 'udhaar', name: a.name, amt: +a.amt }); return 1; }
  if (a.type === 'settle') { const k = Object.keys(S.udh).find(x => x.toLowerCase() === String(a.name).toLowerCase()); if (!k) return 0;
    const p = a.amt ? Math.min(+a.amt, S.udh[k]) : S.udh[k]; S.udh[k] -= p; if (S.udh[k] <= 0) delete S.udh[k];
    S.log.unshift({ id, ts, type: 'settle', name: k, amt: p }); return 1; }
  return 0; }
/** Apply one command. Safe to replay: a command id that was already applied is ignored (needed for offline sync). */
export function applyCommand(S0, cmd) {
  if (cmd.id && (S0.seen || []).includes(cmd.id)) return { state: S0, result: { n: 0, duplicate: true } };
  const S = structuredClone(S0); S.seen = S.seen || []; let result = { ok: true };
  switch (cmd.type) {
    case 'commit': { let n = 0; (cmd.actions || []).forEach((a, i) => { n += applyAction(S, a, cmd.ts, `${cmd.id}:${i}`); }); result = { n }; break; }
    case 'delete': S.log = S.log.filter(x => String(x.id) !== String(cmd.entryId)); break;
    case 'pay': result = { n: applyAction(S, { type: 'settle', name: cmd.name, amt: cmd.amt }, cmd.ts, `${cmd.id}:p`) }; break;
    case 'stock': S.stocked[cmd.item] = cmd.ts; break;
    case 'setPlan': S.pro = !!cmd.pro; break;
    case 'setLang': S.lang = cmd.lang; break;
    case 'reset': { const k = initialState(); k.lang = S.lang; return { state: k, result }; }
    default: throw new Error('unknown command: ' + cmd.type);
  }
  if (cmd.id) { S.seen.push(cmd.id); S.seen = S.seen.slice(-300); }
  return { state: S, result }; }
