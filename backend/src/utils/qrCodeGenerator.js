import QRCode from 'qrcode';
import crypto from 'crypto';

/**
 * Generate a short, human-shareable verification code for a prescription.
 */
export const generateVerificationCode = () =>
  `RX-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

/**
 * Generate a QR code (as a base64 data URL) that encodes the given payload.
 * Used for prescription verification by pharmacists.
 */
export const generateQRCodeDataUrl = async (payload) => {
  const data = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 300,
  });
};

export default generateQRCodeDataUrl;
