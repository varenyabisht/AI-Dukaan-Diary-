// LOGIN: phone number + 6-digit OTP -> signed token. Each phone number = one shop.
import crypto from 'node:crypto';
export function createAuth({ secret, now = () => Date.now() }) {
  const otps = new Map(), hmac = s => crypto.createHmac('sha256', secret).update(s).digest('hex');
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  const normalize = p => { const d = String(p || '').replace(/[^\d]/g, ''); return d.length >= 10 && d.length <= 13 ? d.slice(-10) : null; };
  const shopId = phone => 's' + hmac('shop:' + phone).slice(0, 20);
  return {
    normalize, shopId,
    requestOtp(phone) { const p = normalize(phone); if (!p) throw Object.assign(new Error('Enter a valid 10-digit mobile number'), { status: 400 });
      const old = otps.get(p); if (old && now() - old.sent < 30000) throw Object.assign(new Error('Wait 30 seconds before asking for a new code'), { status: 429 });
      const code = String(crypto.randomInt(100000, 1000000)); otps.set(p, { hash: hmac(p + code), exp: now() + 300000, tries: 0, sent: now() }); return { phone: p, code }; },
    verifyOtp(phone, code) { const p = normalize(phone), e = otps.get(p); const bad = () => Object.assign(new Error('Wrong or expired code'), { status: 401 });
      if (!e || e.exp < now() || e.tries >= 5) throw bad(); e.tries++;
      if (!same(e.hash, hmac(p + String(code)))) throw bad(); otps.delete(p);
      const shop = shopId(p), body = b64({ shop, exp: now() + 30 * 864e5 }); return { shop, token: body + '.' + hmac(body) }; },
    verifyToken(token) { const [body, sig] = String(token || '').split('.'); if (!body || !sig || !same(sig, hmac(body))) return null;
      try { const o = JSON.parse(Buffer.from(body, 'base64url')); return o.exp > now() ? o.shop : null; } catch { return null; } },
  };
}
