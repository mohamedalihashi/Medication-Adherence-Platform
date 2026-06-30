import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { getMessaging } from '../config/firebase.js';
import { emitToUser } from './socketService.js';

/**
 * Create a persisted in-app notification, push it in real time via Socket.io,
 * and send a Firebase Cloud Messaging push to the user's devices.
 */
export const createNotification = async ({ user, title, message, type, data = {} }) => {
  const notification = await Notification.create({ user, title, message, type, data });

  // Real-time, in-app delivery.
  emitToUser(user, 'notification:new', notification);

  // Push notification via FCM (best-effort).
  await sendPushToUser(user, { title, body: message, data });

  return notification;
};

/**
 * Send an FCM push notification to all of a user's registered device tokens.
 */
export const sendPushToUser = async (userId, { title, body, data = {} }) => {
  const messaging = getMessaging();
  if (!messaging) return false;

  const user = await User.findById(userId).select('fcmTokens');
  if (!user || user.fcmTokens.length === 0) return false;

  // FCM data payload values must be strings.
  const stringData = Object.fromEntries(
    Object.entries(data).map(([key, value]) => [key, String(value)])
  );

  try {
    const response = await messaging.sendEachForMulticast({
      tokens: user.fcmTokens,
      notification: { title, body },
      data: stringData,
    });

    // Remove tokens that are no longer valid.
    if (response.failureCount > 0) {
      const invalidTokens = [];
      response.responses.forEach((res, idx) => {
        if (!res.success) invalidTokens.push(user.fcmTokens[idx]);
      });
      if (invalidTokens.length > 0) {
        await User.findByIdAndUpdate(userId, { $pull: { fcmTokens: { $in: invalidTokens } } });
      }
    }
    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[notification] FCM send failed: ${error.message}`);
    return false;
  }
};

export default createNotification;
