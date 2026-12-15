// BEDTIME REPORT: one friendly paragraph + bullet points, in Hindi or English.
import { ITEMS } from './lexicon.js';
import { todaySales, pendTotal, weekMissed, day0 } from './ledger.js';
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const label = (id, hi) => { const i = ITEMS.find(x => x.id === id); return i ? (hi ? i.hi : i.en) : (id || '—'); };
export function buildReport(S, lang = 'en') {
  const hi = lang === 'hi', L = id => label(id, hi), s = todaySales(S), tot = s.reduce((a, e) => a + e.amt, 0), by = {};
  s.forEach(e => { if (e.lines) { const tq = e.lines.reduce((x, l) => x + (l.qty || 1), 0); e.lines.forEach(l => { by[l.item] = (by[l.item] || 0) + e.amt * (l.qty || 1) / tq; }); } else by[e.item || '—'] = (by[e.item || '—'] || 0) + e.amt; });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 3), m = weekMissed(S).slice(0, 3), ud = Object.entries(S.udh).sort((a, b) => b[1] - a[1]), pend = pendTotal(S);
  const sum = t => S.log.filter(e => e.type === t && e.ts >= day0()).reduce((a, e) => a + e.amt, 0), given = sum('udhaar'), got = sum('settle');
  const para = hi
    ? `शुभ रात्रि! आज दुकान पर ${s.length} बिक्री हुई, कुल ${money(tot)}${top[0] ? `, जिसमें सबसे आगे ${L(top[0][0])} (${money(top[0][1])}) रहा` : ''}। ${ud.length ? `${ud.length} ग्राहकों पर ${money(pend)} उधार बाकी है — सबसे ज़्यादा ${ud[0][0]} (${money(ud[0][1])})।` : 'कोई उधार बाकी नहीं — हिसाब साफ़ है।'} ${m[0] ? `इस हफ़्ते ${m[0][1]} बार ${L(m[0][0])} माँगा गया, सुबह की भीड़ से पहले इसे मँगवा लें।` : 'आज कोई सामान छूटा नहीं।'}`
    : `Good evening! Today the counter recorded ${s.length} sale${s.length === 1 ? '' : 's'} worth ${money(tot)}${top[0] ? `, led by ${L(top[0][0])} (${money(top[0][1])})` : ''}. ${ud.length ? `${money(pend)} is pending as udhaar across ${ud.length} customer${ud.length > 1 ? 's' : ''}, with ${ud[0][0]} owing the most (${money(ud[0][1])}).` : 'No udhaar is pending — a clean book.'} ${m[0] ? `${L(m[0][0])} was asked for ${m[0][1]} time${m[0][1] > 1 ? 's' : ''} this week; stock it before the morning rush.` : 'Nothing was missed on the shelf today.'}`;
  const bl = [['💰', hi ? 'बिक्री' : 'Sales', `${money(tot)} (${s.length})`], ['📒', hi ? 'आज दिया उधार' : 'Udhaar given today', money(given)], ['💸', hi ? 'आज वसूली' : 'Collected today', money(got)], ['⏳', hi ? 'बकाया उधार' : 'Pending udhaar', `${money(pend)} · ${ud.length}`]];
  if (top.length) bl.push(['🏆', hi ? 'टॉप बिक्री' : 'Top sellers', top.map(([k, v]) => `${L(k)} ${money(v)}`).join(', ')]);
  if (m.length) bl.push(['📦', hi ? 'छूटी मांग' : 'Missed demand', m.map(([k, n]) => `${L(k)} ×${n}`).join(', ')]);
  bl.push(['✅', hi ? 'कल का काम' : 'Tomorrow', m.length ? (hi ? 'मँगवाएँ: ' : 'Restock: ') + m.map(([k]) => L(k)).join(', ') : (hi ? 'सुबह की भीड़ से पहले मुख्य सामान जाँचें' : 'Check core stock before the morning rush')]);
  return { para, bullets: bl, text: `🌙 *${hi ? 'रात की रिपोर्ट' : 'Bedtime Report'}*\n\n${para}\n\n${bl.map(b => `${b[0]} *${b[1]}:* ${b[2]}`).join('\n')}` };
}
