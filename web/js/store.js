// DATA ON THE PHONE: saves every change locally first (works offline), then syncs to the server.
import { initialState, applyCommand } from '../../core/ledger.js';
const K = 'dd4_state', OB = 'dd4_outbox', TK = 'dd4_token';
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const store = {
  state: { ...initialState(), ...rd(K, {}) }, token: rd(TK, null), onChange: null, busy: false,
  async call(path, method = 'GET', body, raw) {
    const headers = { ...(this.token ? { authorization: 'Bearer ' + this.token } : {}) };
    if (raw) headers['content-type'] = raw.type; else if (body) headers['content-type'] = 'application/json';
    const r = await fetch(path, { method, headers, body: raw ? raw.data : body ? JSON.stringify(body) : undefined });
    let j = {}; try { j = await r.json(); } catch {}
    if (r.status === 401 && this.token) this.logout();
    if (!r.ok) throw Object.assign(new Error(j.error || 'Error'), { status: r.status });
    return j; },
  pendingCount() { return rd(OB, []).length; },
  setToken(t) { this.token = t; wr(TK, t); },
  logout() { this.token = null; wr(TK, null); this.state = initialState(); wr(K, this.state); wr(OB, []); this.onChange?.(); },
  dispatch(cmd) { cmd = { id: uid(), ts: Date.now(), ...cmd }; const r = applyCommand(this.state, cmd); this.state = r.state; wr(K, this.state);
    wr(OB, [...rd(OB, []), cmd]); this.flush(); return cmd.type === 'commit' ? r.result.n : r.result; },
  async flush() { const ob = rd(OB, []); if (!ob.length || !this.token || !navigator.onLine || this.busy) return; this.busy = true;
    try { await this.call('/api/commands', 'POST', { commands: ob }); const sent = new Set(ob.map(c => c.id)); wr(OB, rd(OB, []).filter(c => !sent.has(c.id))); } catch {}
    this.busy = false; if (!rd(OB, []).length) this.pull(); else this.flush(); },
  async pull() { if (!this.token || rd(OB, []).length) return; try { const s = await this.call('/api/state'); if (!rd(OB, []).length) { this.state = { ...initialState(), ...s }; wr(K, this.state); this.onChange?.(); } } catch {} },
};
addEventListener('online', () => store.flush());
