import http from 'http';
import { Server as SocketServer } from 'socket.io';

import app from './app.js';
import env from './config/env.js';
import connectDB from './config/db.js';
import initFirebase from './config/firebase.js';
import { initSocket } from './services/socketService.js';

const start = async () => {
  try {
    await connectDB();
    initFirebase();

    const server = http.createServer(app);

    // Attach Socket.io for real-time chat, notifications, refill & appointment updates.
    const io = new SocketServer(server, {
      cors: {
        origin: env.clientUrl === '*' ? true : env.clientUrl.split(','),
        credentials: true,
      },
    });
    initSocket(io);

    // Make io available to controllers via req.app.get('io').
    app.set('io', io);

    server.listen(env.port, () => {
      // eslint-disable-next-line no-console
      console.log(`[server] Running in ${env.nodeEnv} mode on port ${env.port}`);
      // eslint-disable-next-line no-console
      console.log(`[server] API docs: http://localhost:${env.port}/api/docs`);
    });

    const shutdown = (signal) => {
      // eslint-disable-next-line no-console
      console.log(`[server] ${signal} received. Shutting down gracefully...`);
      server.close(() => process.exit(0));
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason) => {
      // eslint-disable-next-line no-console
      console.error('[server] Unhandled Rejection:', reason);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[server] Failed to start: ${error.message}`);
    process.exit(1);
  }
};

start();
