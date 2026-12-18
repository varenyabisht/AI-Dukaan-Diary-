// THE SERVER: routes only. All shop rules come from /core.
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { FileRepository } from './repository.js'; import { createAuth } from './auth.js'; import { aiUnderstand, hasAI } from './ai.js'; import { transcribe, hasSpeech } from './speech.js';
import { applyCommand } from '../core/ledger.js'; import { parse } from '../core/parser.js'; import { buildReport } from '../core/report.js'; import { looksRelevant } from '../core/validate.js'; import { canUse } from '../core/plans.js';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const MIME = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript;charset=utf-8', '.css': 'text/css;charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' }, ROOTFILES = { '/sw.js': '/web/sw.js', '/manifest.webmanifest': '/web/manifest.webmanifest' };
const send = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json;charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' }); res.end(JSON.stringify(obj)); };
const readBody = (req, max) => new Promise((ok, no) => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n > max) { no(Object.assign(new Error('Request too large'), { status: 413 })); req.destroy(); } else c.push(d); }); req.on('end', () => ok(Buffer.concat(c))); req.on('error', no); });
const readJson = async req => { const b = await readBody(req, 1e6); try { return b.length ? JSON.parse(b) : {}; } catch { throw Object.assign(new Error('Bad JSON'), { status: 400 }); } };
export function createApp({ env = {}, dataDir = 'data', repo: injected, fetchImpl = fetch, now = () => Date.now() } = {}) {
  const repo = injected || new FileRepository(dataDir), auth = createAuth({ secret: env.APP_SECRET || 'dev-secret', now }), otpMode = env.OTP_MODE || 'console', aiUse = new Map();
  const ctxByShop = new Map(); // per-shop conversation context for multi-turn Hinglish
  return http.createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://x'), p = u.pathname;
      if (req.method === 'GET' && p === '/console') { res.writeHead(200, { 'content-type': 'text/html;charset=utf-8' }); return res.end(await readFile(path.join(HERE, 'console.html'))); }
      if (req.method === 'GET' && !p.startsWith('/api/')) {            // the app screens: /, /web/*, /core/*
        const f = path.resolve(ROOT, '.' + (p === '/' ? '/web/index.html' : ROOTFILES[p] || p));
        if (!(f.startsWith(path.join(ROOT, 'web') + path.sep) || f.startsWith(path.join(ROOT, 'core') + path.sep))) return send(res, 404, { error: 'not found' });
        const data = await readFile(f);                                  // read FIRST: a missing file must give a clean 404, never a crash
        res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'cache-control': 'no-cache' }); return res.end(data); }
      if (p === '/api/health') return send(res, 200, { ok: true, ai: hasAI(env), speech: hasSpeech(env), otpMode });
      if (p === '/api/auth/request-otp' && req.method === 'POST') { const { phone } = await readJson(req); const { code, phone: ph } = auth.requestOtp(phone);
        if (otpMode === 'console') console.log(`\n  OTP for ${ph}: ${code}\n`); return send(res, 200, { sent: true, ...(otpMode === 'return' ? { devOtp: code } : {}) }); }
      if (p === '/api/auth/verify' && req.method === 'POST') { const { phone, code } = await readJson(req); return send(res, 200, auth.verifyOtp(phone, code)); }
      // ---- everything below needs a login token ----
      const shop = auth.verifyToken((req.headers.authorization || '').replace(/^Bearer /, ''));
      if (!shop) return send(res, 401, { error: 'Please log in' });
      if (p === '/api/state' && req.method === 'GET') return send(res, 200, await repo.load(shop));
      if (p === '/api/commands' && req.method === 'POST') { const { commands } = await readJson(req);
        if (!Array.isArray(commands) || commands.length > 200) return send(res, 400, { error: 'commands[] required (max 200)' });
        const r = await repo.mutate(shop, async S => { let st = S; const results = []; for (const c of commands) { const o = applyCommand(st, { ...c, ts: Number(c.ts) || now() }); st = o.state; results.push(o.result); } return { state: st, result: results }; });
        return send(res, 200, { results: r.result }); }
      if (p === '/api/understand' && req.method === 'POST') {
        const { text = '', lang = 'en' } = await readJson(req), S = await repo.load(shop), t = String(text).slice(0, 500), l = lang === 'hi' ? 'hi' : 'en';
        const prevCtx = ctxByShop.get(shop) || null;
        const out = parse(t, { lang: l, prices: S.prices, context: prevCtx });
        ctxByShop.set(shop, out.context || null);
        const rules = out.actions || [];
        if (rules.length || out.reply || !looksRelevant(t) || !hasAI(env)) return send(res, 200, { actions: rules, reply: out.reply || '', source: 'rules' });
        const day = shop + new Date(now()).toDateString(), used = aiUse.get(day) || 0; if (used >= Number(env.AI_DAILY_LIMIT || 100)) return send(res, 200, { actions: rules, reply: out.reply || '', source: 'rules', note: 'daily AI limit reached' });
        aiUse.set(day, used + 1);
        try { const a = await aiUnderstand(t, { env, fetchImpl }); return send(res, 200, { actions: a || [], reply: '', source: 'ai' }); }
        catch (e) { return send(res, 200, { actions: rules, reply: out.reply || '', source: 'rules', note: 'AI unavailable' }); } }
      if (p === '/api/speech' && req.method === 'POST') { if (!hasSpeech(env)) return send(res, 501, { error: 'Speech service not configured' });
        const buf = await readBody(req, 5e6), text = await transcribe(buf, { env, contentType: req.headers['content-type'], lang: u.searchParams.get('lang') === 'en' ? 'en-IN' : 'hi-IN', fetchImpl }); return send(res, 200, { text }); }
      if (p === '/api/report' && req.method === 'GET') { const S = await repo.load(shop); return send(res, 200, buildReport(S, u.searchParams.get('lang') === 'hi' ? 'hi' : 'en')); }
      if (p === '/api/plan' && req.method === 'GET') { const S = await repo.load(shop); return send(res, 200, { pro: S.pro, restockTips: canUse(S, 'restockTips'), reportShare: canUse(S, 'reportShare') }); }
      return send(res, 404, { error: 'not found' });
    } catch (e) { if (res.headersSent) return res.end(); send(res, e.status || (e.code === 'ENOENT' ? 404 : 500), { error: e.status ? e.message : 'Something went wrong' }); if (!e.status) console.error(e); }
  });
}
