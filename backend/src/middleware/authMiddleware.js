import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import env from '../config/env.js';
import User from '../models/User.js';

/**
 * Protect routes: verifies the JWT in the Authorization header and attaches
 * the authenticated user to req.user.
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token provided');
  }

  try {
    const decoded = jwt.verify(token, env.jwt.secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user no longer exists');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Account has been deactivated');
    }

    req.user = user;
    return next();
  } catch (error) {
    res.status(401);
    throw new Error(error.name === 'TokenExpiredError' ? 'Session expired, please log in again' : 'Not authorized, token failed');
  }
});

export default protect;
