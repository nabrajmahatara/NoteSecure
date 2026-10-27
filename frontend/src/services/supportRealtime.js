import { io } from 'socket.io-client';
import { API } from './api.js';

const socketOrigin = API.replace(/\/api\/?$/, '');

export function connectSupportUpdates(onUpdate) {
  const socket = io(socketOrigin, { transports: ['websocket', 'polling'] });
  socket.on('support:updated', onUpdate);
  return () => socket.disconnect();
}
