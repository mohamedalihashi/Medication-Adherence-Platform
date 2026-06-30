import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const generateAccessToken = (userId, role) =>
  jwt.sign({ id: userId, role }, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

export const generateRefreshToken = (userId) =>
  jwt.sign({ id: userId }, env.jwt.refreshSecret, { expiresIn: env.jwt.refreshExpiresIn });

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret);

/**
 * Convenience helper returning both tokens for an authenticated user.
 */
export const generateAuthTokens = (user) => ({
  accessToken: generateAccessToken(user._id, user.role),
  refreshToken: generateRefreshToken(user._id),
});

export default generateAccessToken;
