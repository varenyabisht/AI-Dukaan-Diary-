// SCREENS: functions that turn state into HTML. No storage, no network, no shop rules.
import { ITEMS } from '../../core/lexicon.js';
import { TX } from './i18n.js';
import * as L from '../../core/ledger.js';
import { buildReport } from '../../core/report.js';
import { canUse } from '../../core/plans.js';
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const M = n => '₹' + Math.round(n).toLocaleString('en-IN');
const find = id => ITEMS.find(i => i.id === id), emo = id => find(id)?.emoji || '🛍️', lbl = (id, lang) => { const i = find(id); return i ? (lang === 'hi' ? i.hi : i.en) : (id || '—'); };
const lineTxt = (l, lang, T) => `${l.qty !== 1 ? l.qty + (l.unit && l.unit !== 'pkt' ? ' ' + l.unit : '') + ' × ' : ''}${esc(lbl(l.item, lang) || T.cust)}`;
const saleLabel = (a, lang, T) => a.lines && a.lines.length > 1 ? a.lines.map(l => lineTxt(l, lang, T)).join(' + ') : lineTxt(a, lang, T);
const saleIc = a => a.lines && a.lines.length > 1 ? `<span class="it">${a.lines.slice(0, 3).map(l => emo(l.item)).join('')}</span>` : ic(a.item);
const ic = id => `<span class="it">${emo(id)}</span>`;
export const MASCOT=m=>`<svg viewBox="0 0 120 120" data-m="${m}" class="mascot"><defs><radialGradient id="fg" cx="40%" cy="30%"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></radialGradient></defs>
<g class="w"><path d="M10 52q-6 14 0 28M18 56q-4 9 0 20M110 52q6 14 0 28M102 56q4 9 0 20" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linecap="round"/></g>
<path d="M30 40q30-34 60 0z" fill="#0f766e"/><rect x="28" y="38" width="64" height="7" rx="3.5" fill="#14b8a6"/><circle cx="60" cy="14" r="5" fill="#fbbf24"/>
<circle cx="60" cy="72" r="38" fill="url(#fg)"/><circle cx="38" cy="82" r="6" fill="#fb7185" opacity=".45"/><circle cx="82" cy="82" r="6" fill="#fb7185" opacity=".45"/>
<g class="e-calm"><circle cx="46" cy="68" r="5" fill="#1f2937"/><circle cx="74" cy="68" r="5" fill="#1f2937"/><circle cx="48" cy="66" r="1.6" fill="#fff"/><circle cx="76" cy="66" r="1.6" fill="#fff"/><path d="M50 86q10 8 20 0" fill="none" stroke="#7c2d12" stroke-width="3.5" stroke-linecap="round"/></g>
<g class="e-listen"><circle cx="46" cy="66" r="8" fill="#fff"/><circle cx="74" cy="66" r="8" fill="#fff"/><circle cx="47" cy="67" r="4.5" fill="#1f2937"/><circle cx="75" cy="67" r="4.5" fill="#1f2937"/><ellipse cx="60" cy="88" rx="6" ry="7.5" fill="#7c2d12"/><ellipse cx="60" cy="91" rx="3.5" ry="3" fill="#fb7185"/></g>
<g class="e-pause"><path d="M39 69h14M67 69h14" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/><path d="M52 88h16" stroke="#7c2d12" stroke-width="3.5" stroke-linecap="round"/><circle cx="96" cy="26" r="15" fill="#0f172a" stroke="#2dd4bf" stroke-width="2"/><rect x="90" y="19" width="4.5" height="14" rx="1.5" fill="#5eead4"/><rect x="98" y="19" width="4.5" height="14" rx="1.5" fill="#5eead4"/></g>
<g class="e-happy"><path d="M39 70q7-10 14 0M67 70q7-10 14 0" fill="none" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/><path d="M46 82q14 16 28 0z" fill="#7c2d12"/><path d="M52 87q8 5 16 0" fill="none" stroke="#fb7185" stroke-width="3" stroke-linecap="round"/><path d="M98 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fde68a"/></g></svg>`;
export function login(c) { const T = TX[c.S.lang];
  return `<section class="login">${MASCOT('calm')}<h2>${T.app}</h2><p>${T.sub2}</p>
  ${c.step === 'phone' ? `<input id="ph" inputmode="numeric" maxlength="14" placeholder="${T.phoneP}"><button class="go" data-act="otp">${T.getCode}</button>`
  : `<input id="cd" inputmode="numeric" maxlength="6" placeholder="${T.codeP}"><button class="go" data-act="verify">${T.verify}</button>`}
  <p>${esc(c.msg || '')}</p></section>`; }
function pendHTML(c) { const { S, pending } = c, T = TX[S.lang]; if (!pending.length) return '';
  return `<section class="card pop"><h3>${T.conf}</h3>${pending.map((a, i) => {
    const x = `<button data-x="${i}" class="x">✕</button>`, ai = a.source === 'ai' ? '<span class="ai" title="AI">🤖</span>' : '';
    if (a.type === 'sale') return `<div class="chip g">${saleIc(a)}<b>${saleLabel(a, S.lang, T)}</b>${a.bundle ? '<em title="one total">🧺</em>' : ''}${a.est ? '<em title="last price">~</em>' : ''}${ai}<input class="pr" data-i="${i}" inputmode="decimal" placeholder="${T.price}" value="${a.amt ?? ''}">${x}</div>`;
    if (a.type === 'missed') return `<div class="chip r">${ic(a.item)}<b>${esc(lbl(a.item, S.lang))}</b><em>${T.mis}</em>${ai}${x}</div>`;
    if (a.type === 'udhaar') return `<div class="chip a"><span class="it">📒</span><b>${esc(a.name)} <em>${T.ud}</em></b>${ai}<input class="pr" data-i="${i}" inputmode="decimal" placeholder="₹" value="${a.amt ?? ''}">${x}</div>`;
    if (a.type === 'undo') return `<div class="chip r"><span class="it">↩️</span><b>${T.undone}</b>${x}</div>`;
    return `<div class="chip g"><span class="it">💸</span><b>${esc(a.name)}</b><em>${T.pay} ${a.amt ? M(a.amt) : ''}</em>${ai}${x}</div>`; }).join('')}
  <button class="go" data-act="confirm">✓ ${T.all}</button></section>`; }
function logRow(e, lang) { const T = TX[lang], d = new Date(e.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const m = { sale: [saleIc(e), saleLabel(e, lang, T), '+' + M(e.amt), 'g'], missed: [ic(e.item), esc(lbl(e.item, lang)), T.mis, 'r'], udhaar: ['<span class="it">📒</span>', esc(e.name), M(e.amt), 'a'], settle: ['<span class="it">💸</span>', esc(e.name), T.pay + ' ' + M(e.amt), 'g'] }[e.type];
  return `<div class="row ${m[3]}">${m[0]}<div><b>${m[1]}</b><small>${d}</small></div><span class="pill">${m[2]}</span><button class="x" data-del="${e.id}" title="${T.del}">✕</button></div>`; }
export function home(c) { const { S, ms, live, happyUntil, auto } = c, T = TX[S.lang], s = L.todaySales(S), tot = s.reduce((a, e) => a + e.amt, 0);
  const happy = Date.now() < happyUntil, mood = ms === 'listen' ? 'listen' : ms === 'pause' ? 'pause' : happy ? 'happy' : 'calm', hint = ms === 'listen' ? T.lis : ms === 'pause' ? T.pau : happy ? T.saved + ' ✓' : c.busy ? T.think : T.tap;
  return `<section class="hero card"><div><small>${T.sales}</small><div class="big" id="big" data-v="${tot}">${M(tot)}</div><small>${s.length} ${T.ent}</small></div><div class="side"><small>${T.pend}</small><b class="amb">${M(L.pendTotal(S))}</b></div></section>
  <section class="micwrap"><button class="orb mas ${ms}" data-act="mic" aria-label="mascot"><span class="ring"></span><span class="ring r2"></span>${MASCOT(mood)}</button>
  <div class="wave ${ms === 'listen' ? 'on' : ''}">${Array.from({ length: 28 }, (_, i) => `<i style="animation-delay:${(i * 57) % 700}ms"></i>`).join('')}</div><p class="hint">${hint}</p><p id="live" class="live">${esc(live)}</p>
  <button class="go sv" id="svb" data-act="finish" ${live && ms !== 'idle' ? '' : 'hidden'}>✓ ${T.saveE}</button>
  <label class="auto"><input type="checkbox" id="auto" ${auto ? 'checked' : ''}><span></span>${T.auto}</label></section>
  ${pendHTML(c)}<form class="tin" id="tf"><input id="ti" autocomplete="off" placeholder="${T.type}"><button>${T.add}</button></form>
  <div class="chips"><small>${T.ex}:</small>${T.samples.map(x => `<button class="ex" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
  <h3 class="sec">${T.rec}</h3>${S.log.slice(0, 8).map(e => logRow(e, S.lang)).join('') || `<p class="empty">${T.nolog}</p>`}`; }
const lock = (S, f, label, extra = '') => canUse(S, f) ? null : `<button class="lk ${extra}" data-act="plan">🔒 ${label}</button>`;
export function udhaar(c) { const { S } = c, T = TX[S.lang], e = Object.entries(S.udh);
  return `<section class="hero card"><div><small>${T.pend}</small><div class="big amb">${M(L.pendTotal(S))}</div></div><div class="side"><small>${e.length} ${T.cust}</small></div></section>` + (e.map(([n, a]) => {
    const msg = S.lang === 'hi' ? `नमस्ते ${n} जी, आपका ₹${Math.round(a)} उधार बाकी है। धन्यवाद 🙏` : `Hi ${n}, your pending udhaar is ₹${Math.round(a)}. Thank you 🙏`;
    return `<div class="card cust"><div class="rowh"><b class="av">${esc(n[0] || '?')}</b><b class="nm">${esc(n)}</b><span class="big2 amb">${M(a)}</span></div><div class="act"><input inputmode="decimal" placeholder="₹" data-pay="${esc(n)}"><button data-act="pay" data-n="${esc(n)}">${T.paid}</button>${lock(S, 'udhaarReminders', T.remind, 'btn2') || `<a class="btn2" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${T.remind}</a>`}</div></div>`; }).join('') || `<p class="empty">${T.unp}</p>`); }
export function demand(c) { const { S } = c, T = TX[S.lang], m = L.weekMissed(S), pro = canUse(S, 'restockTips');
  return `<h3 class="sec">${T.dem}</h3>` + (m.map(([k, n]) => `<div class="card cust ${n >= 3 && pro ? 'hot' : ''}"><div class="rowh">${ic(k)}<b class="nm">${esc(lbl(k, S.lang))}</b><span class="pill r">${n} ${T.asked}</span></div><div class="bar"><i style="width:${Math.min(100, n * 20)}%"></i></div><div class="act">${n >= 3 ? (pro ? `<span class="hotb">🔥 ${T.hot}</span>` : `<button class="lk ex" data-act="plan">🔒 ${T.hot}</button>`) : '<span class="hotb"></span>'}<button data-act="stocked" data-k="${esc(k)}">${T.stock}</button></div></div>`).join('') || `<p class="empty">${T.nodem}</p>`); }
export function report(c) { const { S } = c, T = TX[S.lang], r = buildReport(S, S.lang), now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const days = [...Array(7)].map((_, i) => { const a = L.day0(6 - i), b = a + 864e5; return { d: new Date(a).getDay(), v: S.log.filter(e => e.type === 'sale' && e.ts >= a && e.ts < b).reduce((x, e) => x + e.amt, 0) }; }), mx = Math.max(1, ...days.map(x => x.v)), share = canUse(S, 'reportShare');
  return `<div class="chat"><div class="day">${new Date().toLocaleDateString(S.lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' })}</div><div class="bub"><div class="bn">🏪 ${T.app}</div><h4>🌙 ${T.rep}</h4><p class="para">${esc(r.para)}</p><ul>${r.bullets.map(b => `<li><span>${b[0]}</span><div><b>${esc(b[1])}</b>${esc(b[2])}</div></li>`).join('')}</ul><div class="tm">${now} <i>✓✓</i></div></div></div>
  <section class="card"><h3>${T.week}</h3><div class="spark">${days.map(x => `<div><i style="height:${Math.max(4, x.v / mx * 70)}px"></i><small>${T.days[x.d]}</small></div>`).join('')}</div></section>
  <div class="act two">${share ? `<button data-act="copy">⧉ ${T.copy}</button><a class="btn2 wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(r.text)}">${T.share}</a>` : `<button class="lk" data-act="plan">🔒 ${T.copy}</button><button class="lk btn2 wa" data-act="plan">🔒 ${T.share}</button>`}</div>`; }
export function plan(c) { const { S, planSel } = c, T = TX[S.lang];
  return `<div class="mbox pop"><div class="mh"><span class="badge">👑 ${T.proT}</span><button class="x" data-act="closeplan">✕</button></div><div class="price">₹99 <small>/ ${T.perM}</small></div>
  <div class="two2"><div class="tier ${planSel === 'free' ? 'sel' : ''}" data-p="free"><b>${T.free}</b><div class="pv">₹0</div><small>${T.freeD}</small></div><div class="tier pro ${planSel === 'pro' ? 'sel' : ''}" data-p="pro"><b>${T.proT}</b><div class="pv">₹99</div><small>${T.proD}</small></div></div>
  <ul class="perks">${(planSel === 'pro' ? T.perks : T.fp).map(p => `<li>✓ ${p}</li>`).join('')}</ul><div class="act two"><button class="go" data-act="activate">${planSel === 'pro' ? (S.pro ? T.actv : T.act) : (S.pro ? T.useFree : T.actv)}</button><button class="ex" data-act="closeplan">${T.close}</button></div></div>`; }
export function account(c) { const T = TX[c.S.lang];
  return `<div class="mbox pop"><div class="mh"><span class="badge">👤 ${T.account}</span><button class="x" data-act="closeplan">✕</button></div>
  <div class="tier"><small>${T.loggedAs}</small><div class="pv">${esc(c.phoneMask || '—')}</div></div>
  <p style="color:var(--mu);font-size:12.5px;line-height:1.5">${T.logoutNote}</p>
  <div class="act two"><button class="go" style="background:linear-gradient(90deg,#fda4af,#fb7185)" data-act="logout">⏻ ${T.logout}</button><button class="ex" data-act="closeplan">${T.close}</button></div></div>`; }
