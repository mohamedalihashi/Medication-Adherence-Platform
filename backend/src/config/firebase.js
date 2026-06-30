import admin from 'firebase-admin';
import env from './env.js';

let firebaseApp = null;

/**
 * Initialize the Firebase Admin SDK for sending push notifications via FCM.
 * Credentials are read from environment variables so no secret file is committed.
 */
const initFirebase = () => {
  if (firebaseApp) return firebaseApp;

  const { projectId, clientEmail, privateKey } = env.firebase;

  if (!projectId || !clientEmail || !privateKey) {
    // eslint-disable-next-line no-console
    console.warn('[firebase] Credentials not set. Push notifications are disabled.');
    return null;
  }

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        // Replace escaped newlines that come from .env single-line values.
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });
    // eslint-disable-next-line no-console
    console.log('[firebase] Firebase Admin initialized');
    return firebaseApp;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[firebase] Initialization failed: ${error.message}`);
    return null;
  }
};

export const getMessaging = () => {
  const app = initFirebase();
  return app ? admin.messaging() : null;
};

export const isFirebaseConfigured = () => Boolean(initFirebase());

export default initFirebase;
