import 'dotenv/config';
const required = ['MONGODB_URI'];
export const env = { nodeEnv: process.env.NODE_ENV || 'development', port: Number(process.env.PORT || 3000), mongoUri: process.env.MONGODB_URI, webOrigin: process.env.WEB_ORIGIN || 'http://localhost:5173', publicUrl: process.env.PUBLIC_APP_URL || 'http://localhost:5173', maxLength: Number(process.env.NOTE_MAX_LENGTH || 50000), dnsServers: (process.env.DNS_SERVERS || '1.1.1.1,1.0.0.1').split(',').map(value => value.trim()).filter(Boolean) };
export const corsOrigins = env.nodeEnv === 'production' ? [env.webOrigin] : [...new Set([env.webOrigin, 'http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'])];
export function validateEnv() { const missing = required.filter(k => !process.env[k]); if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`); }
if (process.argv[1]?.endsWith('env.js')) { try { validateEnv(); console.log('Environment configuration is valid.'); } catch (e) { console.error(e.message); process.exit(1); } }
