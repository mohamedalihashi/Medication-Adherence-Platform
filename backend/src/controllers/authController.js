import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import User, { ROLES } from '../models/User.js';
import { generateAuthTokens, verifyRefreshToken, generateAccessToken } from '../utils/generateToken.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import { createRoleProfile } from '../utils/userProfile.js';

// @desc    Public registration is disabled — accounts are created by admin only.
// @route   POST /api/auth/register
// @access  Public (disabled)
export const register = asyncHandler(async (req, res) => {
  res.status(403);
  throw new Error(
    'Self-registration is disabled. Please contact your administrator to create an account.'
  );
});

// @desc    Authenticate user and return tokens
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account has been deactivated. Contact the administrator.');
  }

  user.lastLogin = new Date();
  await user.save();

  const tokens = generateAuthTokens(user);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user, ...tokens },
  });
});

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) {
    res.status(400);
    throw new Error('Refresh token is required');
  }

  try {
    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      res.status(401);
      throw new Error('Invalid refresh token');
    }

    res.status(200).json({
      success: true,
      data: { accessToken: generateAccessToken(user._id, user.role) },
    });
  } catch (error) {
    res.status(401);
    throw new Error('Invalid or expired refresh token');
  }
});

// @desc    Get current user's profile
// @route   GET /api/auth/me
// @access  Private
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
});

// @desc    Update current user's profile
// @route   PUT /api/auth/me
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phoneNumber, language, profileImage, notificationSettings, twoFactorEnabled } = req.body;
  const user = await User.findById(req.user._id);

  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
  if (language !== undefined) user.language = language;
  if (twoFactorEnabled !== undefined) user.twoFactorEnabled = twoFactorEnabled;
  if (notificationSettings) {
    user.notificationSettings = { ...user.notificationSettings?.toObject?.() || user.notificationSettings, ...notificationSettings };
  }
  if (profileImage !== undefined) user.profileImage = profileImage;
  if (req.file) user.profileImage = req.file.path || req.file.secure_url;

  await user.save();
  res.status(200).json({ success: true, message: 'Profile updated', data: user });
});

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  res.status(200).json({ success: true, message: 'Password changed successfully' });
});

// @desc    Request a password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always respond with success to avoid leaking which emails exist.
  if (user) {
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save({ validateBeforeSave: false });
    await sendPasswordResetEmail(user.email, resetToken);
  }

  res.status(200).json({
    success: true,
    message: 'If an account exists for that email, a reset link has been sent.',
  });
});

// @desc    Reset password using a token
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashed = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.status(200).json({ success: true, message: 'Password has been reset successfully' });
});

// @desc    Register a device FCM token for push notifications
// @route   POST /api/auth/fcm-token
// @access  Private
export const registerFcmToken = asyncHandler(async (req, res) => {
  const { fcmToken } = req.body;
  if (!fcmToken) {
    res.status(400);
    throw new Error('fcmToken is required');
  }

  await User.findByIdAndUpdate(req.user._id, { $addToSet: { fcmTokens: fcmToken } });
  res.status(200).json({ success: true, message: 'Device registered for notifications' });
});
