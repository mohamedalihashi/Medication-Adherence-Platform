import crypto from 'crypto';

const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$';

/**
 * Generate a readable temporary password for admin-created accounts.
 */
export const generateTemporaryPassword = (length = 10) => {
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes, (byte) => CHARSET[byte % CHARSET.length]).join('');
};

export default generateTemporaryPassword;
