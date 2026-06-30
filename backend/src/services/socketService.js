import jwt from 'jsonwebtoken';
import env from '../config/env.js';

let ioInstance = null;

// Map of userId -> Set of socket ids (a user may be connected on multiple devices).
const onlineUsers = new Map();

const addSocket = (userId, socketId) => {
  if (!onlineUsers.has(userId)) onlineUsers.set(userId, new Set());
  onlineUsers.get(userId).add(socketId);
};

const removeSocket = (userId, socketId) => {
  const set = onlineUsers.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) onlineUsers.delete(userId);
};

/**
 * Initialize Socket.io: authenticate connections with JWT and wire up
 * chat, notification, refill, and appointment real-time channels.
 */
export const initSocket = (io) => {
  ioInstance = io;

  // Authenticate every socket connection using the JWT handshake token.
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Authentication error: token required'));

    try {
      const decoded = jwt.verify(token, env.jwt.secret);
      socket.userId = decoded.id;
      socket.role = decoded.role;
      return next();
    } catch (error) {
      return next(new Error('Authentication error: invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId } = socket;
    addSocket(userId, socket.id);
    // Personal room used to push targeted notifications/messages.
    socket.join(`user:${userId}`);

    socket.on('chat:join', (chatId) => {
      socket.join(`chat:${chatId}`);
    });

    socket.on('chat:typing', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('chat:typing', { userId });
    });

    socket.on('disconnect', () => {
      removeSocket(userId, socket.id);
    });
  });

  return io;
};

export const getIO = () => ioInstance;

export const isUserOnline = (userId) => onlineUsers.has(String(userId));

/**
 * Emit an event to a specific user's personal room.
 */
export const emitToUser = (userId, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
};

/**
 * Emit an event to everyone in a chat room.
 */
export const emitToChat = (chatId, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(`chat:${chatId}`).emit(event, payload);
};

export default initSocket;
