// WIRING: clicks, microphone, server calls -> brain -> ledger -> screens.
import { parse } from '../../core/parser.js';
import { looksRelevant } from '../../core/validate.js';
import { ready } from '../../core/ledger.js';
import { buildReport } from '../../core/report.js';
import { store } from './store.js';
import { TX } from './i18n.js';
import * as V from './views.js';
import { createVoice } from './voice.js';

const $ = s => document.querySelector(s);
const ls = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};

let tab = 0, pendingNotes = [], pending = [], live = '', ms = 'idle', happyUntil = 0,
    planSel = 'pro', toastT = null, step = 'phone', phone = '', msg = '', busy = false,
    auto = ls.get('dd4_auto') === '1', health = {};

const S = () => store.state;
const t = () => TX[S().lang];
const hi = () => S().lang === 'hi';

fetch('/api/health').then(r => r.json()).then(h => { health = h; }).catch(() => {});

const voice = createVoice({
  onLive: x => {
    live = x;
    const l = $('#live');
    if (l) l.textContent = x;
    const sv = $('#svb');
    if (sv) sv.hidden = !x;
  },
  onAutoFinish: () => finish(),
  onFail: () => { ms = 'idle'; toast(t().nomic); render(); },
  serverSpeech: () => !!health.speech,
  transcribe: async (blob, lang) => (await store.call('/api/speech?lang=' + (lang === 'hi' ? 'hi' : 'en'), 'POST', null, { data: blob, type: blob.type || 'audio/webm' })).text || ''
});

function toast(m) {
  const e = $('#toast');
  if (!e) return;
  e.textContent = m;
  e.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => e.classList.remove('on'), 2200);
}

const mask = p => {
  const d = String(p || '').replace(/\D/g, '').slice(-10);
  return d.length === 10 ? d.slice(0, 2) + '••••••' + d.slice(-2) : '';
};

const ctx = () => ({
  notes: pendingNotes, S: S(), ms, pending, live, happyUntil, planSel,
  auto, busy, step, msg, tab, phoneMask: mask(ls.get('dd4_phone'))
});

function doCommit(list) {
  const n = store.dispatch({ type: 'commit', actions: list });
  if (n) {
    happyUntil = Date.now() + 2600;
    setTimeout(() => {
      if (!document.activeElement || document.activeElement.tagName !== 'INPUT') render();
    }, 2700);
  }
  return n;
}

async function handle(text) {
  text = (text || '').trim();
  if (!text) return;

  let acts = [];
  try {
    acts = parse(text, { lang: S().lang, prices: S().prices }) || [];
  } catch (err) {
    console.error('parser error:', err);
    acts = [];
  }

  if (!acts.length && store.token && navigator.onLine && looksRelevant(text)) {
    busy = true;
    render();
    try {
      const r = await store.call('/api/understand', 'POST', { text, lang: S().lang });
      if (r.actions?.length) acts = r.actions;
    } catch {}
    busy = false;
  }

  pendingNotes = acts.notes || [];
  pending = acts;

  if (!pending.length) {
    const pn = pendingNotes.filter(n => n.type === 'price');
    toast(pn.length
      ? '💬 ' + t().priceNoted + ': ' + pn.map(n => V.itemLabel(n.item, S().lang) + ' ₹' + n.price).join(', ')
      : t().none);
    render();
    return;
  }

  if (auto && ready(pending)) {
    doCommit(pending);
    pending = [];
    toast(t().saved);
  }
  render();
}

async function mic() {
  if (ms === 'idle') {
    voice.reset();
    live = '';
    if (!(await voice.start(S().lang, auto))) {
      toast(t().nomic);
      const i = $('#ti');
      i && i.focus();
      return;
    }
    ms = 'listen';
  } else if (ms === 'listen') {
    voice.pause();
    ms = 'pause';
  } else if (await voice.resume(S().lang, auto)) {
    ms = 'listen';
  }
  render();
}

async function finish() {
  const keep = auto && ms === 'listen', lang = S().lang;
  ms = 'idle';
  busy = true;
  render();
  let txt = '';
  try { txt = await voice.finish(lang); } catch { toast(t().nomic); }
  voice.reset();
  live = '';
  busy = false;
  await handle(txt);
  if (keep && await voice.start(lang, true)) {
    ms = 'listen';
    render();
  }
}

function render() {
  const T = t(), c = ctx(), logged = !!store.token;
  const title = $('#title'), sub = $('#sub'), langEl = $('#lang'), pro = $('#pro');
  if (title) title.textContent = T.app;
  if (sub) sub.textContent = T.sub;
  if (langEl) langEl.textContent = hi() ? 'EN' : 'हि';
  if (pro) {
    pro.textContent = !logged ? '' : S().pro ? '👑 ' + T.proT : '₹99';
    pro.hidden = !logged;
  }
  const nav = $('#nav'); if (nav) nav.style.display = logged ? '' : 'none';
  const acct = $('#acct'); if (acct) { acct.hidden = !logged; acct.title = T.account; }
  document.querySelectorAll('.tab').forEach((b, i) => {
    b.classList.toggle('on', i === tab);
    const sp = b.querySelector('span');
    if (sp) sp.textContent = T.tabs[i];
  });
  const main = $('#main');
  if (main) main.innerHTML = !logged ? V.login(c) : [V.home, V.udhaar, V.demand, V.report][tab](c);
  const off = $('#off'); if (off) off.textContent = T.off;
  const inst = $('#install'); if (inst) { inst.textContent = '⬇ ' + T.install; inst.hidden = !installable(); }
  const updt = $('#updt'); if (updt) updt.textContent = T.update;
  const updbtn = $('#updbtn'); if (updbtn) updbtn.textContent = T.updBtn;
  const b = $('#big');
  if (b) {
    const v = +b.dataset.v, st = performance.now();
    (function f(n) {
      const p = Math.min(1, (n - st) / 500);
      b.textContent = '₹' + Math.round(v * p).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(f);
    })(st);
  }
}

store.onChange = () => {
  if (ms === 'idle' && !pending.length && !document.activeElement?.matches?.('input')) render();
};

const openPlan = k => {
  if (k) planSel = k;
  const pm = $('#pm'); if (!pm) return;
  pm.innerHTML = V.plan(ctx());
  pm.classList.add('on');
};
const closePlan = () => {
  const pm = $('#pm'); if (!pm) return;
  pm.classList.remove('on');
  planSel = 'pro';
};

document.addEventListener('click', async e => {
  const tr = e.target.closest('.tier');
  if (tr) { openPlan(tr.dataset.p); return; }
  const q = e.target.closest('button,a');
  if (!q) return;
  const d = q.dataset;

  if (q.id === 'install') {
    if (deferred) { deferred.prompt(); deferred = null; render(); }
    else toast(t().iosHint);
    return;
  }
  if (q.id === 'updbtn') { swReg?.waiting?.postMessage('SKIP_WAITING'); return; }

  if (d.act === 'otp') {
    const v = $('#ph').value;
    try {
      const r = await store.call('/api/auth/request-otp', 'POST', { phone: v });
      phone = v; step = 'code';
      msg = r.devOtp ? t().codeSent + ' (' + r.devOtp + ')' : t().codeSent;
    } catch (x) { msg = x.message; }
    render();
  }
  else if (d.act === 'verify') {
    try {
      const r = await store.call('/api/auth/verify', 'POST', { phone, code: $('#cd').value });
      store.setToken(r.token);
      ls.set('dd4_phone', phone);
      step = 'phone'; msg = '';
      await store.pull();
    } catch (x) { msg = t().wrong; }
    render();
  }
  else if (d.act === 'mic') mic();
  else if (d.act === 'finish') finish();
  else if (d.act === 'confirm') {
    if (!ready(pending)) { toast(t().price); return; }
    const n = doCommit(pending);
    pending = [];
    toast(t().saved + ' ✓ ' + n);
    render();
  }
  else if (d.x !== undefined) { pending.splice(+d.x, 1); render(); }
  else if (d.del) { store.dispatch({ type: 'delete', entryId: d.del }); render(); }
  else if (d.ex) handle(d.ex);
  else if (d.act === 'pay') {
    const i = document.querySelector(`[data-pay="${CSS.escape(d.n)}"]`);
    store.dispatch({ type: 'pay', name: d.n, amt: +i.value || null });
    render();
    toast(t().saved);
  }
  else if (d.act === 'stocked') { store.dispatch({ type: 'stock', item: d.k }); render(); }
  else if (d.act === 'copy') {
    try { await navigator.clipboard.writeText(buildReport(S(), S().lang).text); toast(t().copied); }
    catch { toast(buildReport(S(), S().lang).text); }
  }
  else if (d.act === 'plan' || q.id === 'pro') openPlan();
  else if (d.act === 'closeplan') closePlan();
  else if (d.act === 'activate') {
    store.dispatch({ type: 'setPlan', pro: planSel === 'pro' });
    closePlan();
    render();
    toast(t().actv);
  }
  else if (q.id === 'lang') {
    voice.cancel();
    voice.reset();
    ms = 'idle';
    live = '';
    store.dispatch({ type: 'setLang', lang: hi() ? 'en' : 'hi' });
    render();
  }
  else if (q.id === 'acct') {
    V.sync?.(ctx());
    const pm = $('#pm');
    if (pm) { pm.innerHTML = V.account(ctx()); pm.classList.add('on'); }
  }
  else if (d.act === 'logout') {
    await store.flush();
    if (store.pendingCount() > 0) { toast(t().unsynced); return; }
    closePlan();
    voice.cancel();
    store.logout();
    tab = 0;
    pending = [];
    render();
  }
  else if (q.classList.contains('tab')) { tab = +d.t; render(); }
});

document.addEventListener('input', e => {
  if (e.target.classList.contains('pr')) {
    const a = pending[+e.target.dataset.i];
    if (a) a.amt = e.target.value === '' ? null : parseFloat(e.target.value);
  }
});

document.addEventListener('change', e => {
  if (e.target.id === 'auto') {
    auto = e.target.checked;
    ls.set('dd4_auto', auto ? '1' : '0');
  }
});

document.addEventListener('submit', e => {
  if (e.target.id === 'tf') {
    e.preventDefault();
    const i = $('#ti'), v = i.value;
    i.value = '';
    handle(v);
  }
});

addEventListener('online', () => $('#off')?.classList.remove('on'));
addEventListener('offline', () => $('#off')?.classList.add('on'));
if (!navigator.onLine) $('#off')?.classList.add('on');

// ---- installable app (PWA) + offline screens
let deferred = null, swReg = null;
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
const installable = () => !!store.token && !standalone && (!!deferred || ios);

addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; render(); });
addEventListener('appinstalled', () => { deferred = null; render(); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').then(reg => {
    swReg = reg;
    const check = () => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        const u = $('#upd'); if (u) u.hidden = false;
      }
    };
    check();
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed') check(); });
    });
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloaded) { reloaded = true; location.reload(); }
  });
}

render();
store.flush();
store.pull();