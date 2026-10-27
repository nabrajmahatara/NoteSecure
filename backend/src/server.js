import { setServers } from 'node:dns';
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDatabase } from './config/database.js';
import { corsOrigins, env, validateEnv } from './config/env.js';
import { networkHash } from './utils/network.js';
import SavrFile from './models/SavrFile.js';
import ClipboardFile from './models/ClipboardFile.js';
import { cleanupExpiredSavrFiles } from './controllers/savrController.js';
import { cleanupExpiredClipboardFiles } from './controllers/clipboardController.js';

validateEnv();
try { setServers(env.dnsServers); console.log(`Using DNS resolvers: ${env.dnsServers.join(', ')}`); } catch (error) { console.error('DNS resolver configuration failed:', error.message); }

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: (origin, callback) => callback(null, !origin || corsOrigins.includes(origin)) } });
app.locals.io = io;

io.on('connection', socket => {
  // SSAVR is intentionally network-scoped. Notes and Rooms do not expose unauthenticated socket channels.
  socket.on('savr:join', () => socket.join(`savr:${networkHash(socket.handshake.headers, socket.handshake.address)}`));
});

connectDatabase().then(async () => {
  for (const model of [SavrFile, ClipboardFile]) await model.collection.dropIndex('expiresAt_1').catch(error => { if (error.codeName !== 'IndexNotFound' && error.code !== 27 && error.code !== 26) throw error; });
  await Promise.all([cleanupExpiredSavrFiles(), cleanupExpiredClipboardFiles()]);
  setInterval(() => Promise.all([cleanupExpiredSavrFiles(), cleanupExpiredClipboardFiles()]).catch(error => console.error('Upload cleanup failed:', error.message)), 10 * 60 * 1000).unref();
  server.listen(env.port, () => console.log(`API on :${env.port}`));
}).catch(error => { console.error('Database connection failed:', error.message); process.exit(1); });
