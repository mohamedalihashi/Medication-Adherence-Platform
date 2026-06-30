import { v2 as cloudinary } from 'cloudinary';
import env from './env.js';

const isConfigured = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
);

if (isConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
} else {
  // eslint-disable-next-line no-console
  console.warn('[cloudinary] Credentials not set. File uploads to Cloudinary are disabled.');
}

export const isCloudinaryConfigured = isConfigured;
export default cloudinary;
