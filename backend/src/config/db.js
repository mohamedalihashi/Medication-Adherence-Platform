import dns from 'node:dns';
import mongoose from 'mongoose';
import env from './env.js';

/**
 * mongodb+srv URIs require DNS SRV lookups. Local DNS proxies (127.0.0.1) on
 * Windows often refuse SRV queries (ECONNREFUSED). Fall back to public resolvers.
 */
const configureDnsForAtlas = () => {
  const custom = process.env.DNS_SERVERS?.split(',').map((s) => s.trim()).filter(Boolean);
  if (custom?.length) {
    dns.setServers(custom);
    return;
  }

  const servers = dns.getServers();
  const usesLoopback = servers.some((s) => s.startsWith('127.') || s === '::1');
  if (usesLoopback) {
    dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
  }
};

configureDnsForAtlas();

/**
 * Establish a connection to MongoDB Atlas.
 * Retries are handled by the driver; on a fatal failure we exit so the
 * process manager (pm2/Docker/nodemon) can restart the service.
 */
const connectDB = async () => {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is not defined. Set it in backend/.env');
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 15000,
      autoIndex: !env.isProduction,
    });

    // eslint-disable-next-line no-console
    console.log(`[db] MongoDB Atlas connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[db] MongoDB connection error: ${error.message}`);
    throw error;
  }
};

mongoose.connection.on('disconnected', () => {
  // eslint-disable-next-line no-console
  console.warn('[db] MongoDB disconnected');
});

mongoose.connection.on('error', (error) => {
  // eslint-disable-next-line no-console
  console.error(`[db] MongoDB error: ${error.message}`);
});

export default connectDB;
