import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, PDF'));
  }
};

/**
 * Custom multer storage engine that streams uploads directly to Cloudinary
 * using the Cloudinary v2 SDK. Replaces the unmaintained
 * `multer-storage-cloudinary` package, which only supports Cloudinary v1.
 */
class CloudinaryStorageEngine {
  _handleFile(req, file, cb) {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'medication-adherence', resource_type: 'auto' },
      (error, result) => {
        if (error) return cb(error);
        return cb(null, {
          path: result.secure_url,
          filename: result.public_id,
          size: result.bytes,
        });
      }
    );
    file.stream.pipe(stream);
  }

  _removeFile(req, file, cb) {
    if (!file.filename) return cb(null);
    cloudinary.uploader
      .destroy(file.filename)
      .then(() => cb(null))
      .catch(cb);
  }
}

// Use Cloudinary storage when configured, otherwise fall back to local disk.
const storage = isCloudinaryConfigured
  ? new CloudinaryStorageEngine()
  : multer.diskStorage({
      destination: path.join(__dirname, '..', 'uploads'),
      filename: (req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${unique}${path.extname(file.originalname)}`);
      },
    });

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

export default upload;
