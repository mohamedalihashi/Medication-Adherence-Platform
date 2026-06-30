import nodemailer from 'nodemailer';
import env from '../config/env.js';

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;
  if (!env.email.host || !env.email.user) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.email.host,
    port: env.email.port,
    secure: env.email.secure,
    auth: {
      user: env.email.user,
      pass: env.email.password,
    },
  });

  return transporter;
};

/**
 * Send an email. Returns false (without throwing) when SMTP is not configured
 * so that auth flows keep working during development.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const tx = getTransporter();
  if (!tx) {
    // eslint-disable-next-line no-console
    console.warn(`[email] SMTP not configured. Skipped email to ${to}: ${subject}`);
    return false;
  }

  await tx.sendMail({
    from: env.email.from,
    to,
    subject,
    text,
    html,
  });
  return true;
};

export const sendPasswordResetEmail = async (to, resetToken) => {
  const resetUrl = `${env.clientUrl}/reset-password?token=${resetToken}`;
  return sendEmail({
    to,
    subject: 'Reset your password',
    html: `
      <div style="font-family:Arial,sans-serif;color:#111827">
        <h2 style="color:#059669">Password Reset Request</h2>
        <p>You requested to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 20px;background:#059669;color:#fff;border-radius:12px;text-decoration:none">Reset Password</a>
        <p style="color:#6b7280;font-size:12px;margin-top:16px">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
    text: `Reset your password using this link (expires in 1 hour): ${resetUrl}`,
  });
};

export default sendEmail;
