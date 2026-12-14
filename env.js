// Reads secrets from the .env file (never put keys in code). Creates APP_SECRET automatically on first run.
import fs from 'node:fs'; import crypto from 'node:crypto';
export function loadEnv(file = '.env') {
  const env = { ...process.env };
  try { for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in env)) env[m[1]] = m[2].replace(/^["']|["']$/g, ''); } } catch {}
  if (!env.APP_SECRET) { env.APP_SECRET = crypto.randomBytes(32).toString('hex'); try { fs.appendFileSync(file, `\nAPP_SECRET=${env.APP_SECRET}\n`); } catch {} }
  return env;
}
