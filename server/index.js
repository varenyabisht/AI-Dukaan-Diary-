import { loadEnv } from './env.js'; import { createApp } from './app.js'; import { hasAI } from './ai.js'; import { hasSpeech } from './speech.js';
process.on('uncaughtException', e => console.error('Unexpected error (server kept running):', e)); process.on('unhandledRejection', e => console.error('Unhandled promise error:', e));
const env = loadEnv(), port = env.PORT || 3000; let repo;
if (process.env.RENDER && !process.env.APP_SECRET) console.warn('WARNING: set APP_SECRET in Render -> Environment, or everyone is logged out on every restart.');
if (env.DATABASE_URL) { const { PgRepository } = await import('./pg.js'); repo = await PgRepository.create(env.DATABASE_URL); console.log('Storage: Postgres (permanent)'); }
else console.log('Storage: local files in the data/ folder (set DATABASE_URL for permanent storage)');
createApp({ env, dataDir: env.DATA_DIR || 'data', repo }).listen(port, () => console.log(`Dukaan server running → http://localhost:${port}\n  AI: ${hasAI(env) ? 'on' : 'off (no key)'} · Speech: ${hasSpeech(env) ? 'on' : 'off (no key)'} · OTP: ${env.OTP_MODE || 'console'}`));
