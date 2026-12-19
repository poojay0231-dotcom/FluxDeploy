import nodemailer from 'nodemailer';
import { AppError } from '../utils/errors.js';

let cachedTransport;
let cachedTransportKey;

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const from = process.env.SMTP_FROM?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const anyConfigured = Boolean(host || from || user || pass);

  if (!anyConfigured) {
    if (process.env.NODE_ENV === 'production') {
      throw new AppError('Password reset email delivery is not configured', 503, 'EMAIL_DELIVERY_UNAVAILABLE');
    }
    return null;
  }
  if (!host || !from || Boolean(user) !== Boolean(pass)) {
    throw new AppError('SMTP configuration is incomplete', 503, 'EMAIL_DELIVERY_UNAVAILABLE');
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new AppError('SMTP_PORT must be a valid port number', 500, 'INVALID_EMAIL_CONFIGURATION');
  }
  return {
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    from,
    auth: user ? { user, pass } : undefined
  };
}

export function assertPasswordResetDeliveryAvailable() {
  return getSmtpConfig();
}

export async function sendPasswordResetEmail({ to, resetUrl }) {
  const config = getSmtpConfig();
  if (!config) {
    console.info(`[auth:development] Password reset link: ${resetUrl}`);
    return { mode: 'development-log' };
  }

  const transportKey = JSON.stringify(config);
  if (!cachedTransport || cachedTransportKey !== transportKey) {
    cachedTransport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: config.auth
    });
    cachedTransportKey = transportKey;
  }

  const escapedResetUrl = resetUrl.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
  await cachedTransport.sendMail({
    from: config.from,
    to,
    subject: 'Reset your ReleasePilot password',
    text: `Use this one-time link to reset your ReleasePilot password. It expires soon: ${resetUrl}`,
    html: `<p>Use this one-time link to reset your ReleasePilot password. It expires soon:</p><p><a href="${escapedResetUrl}">Reset password</a></p>`
  });
  return { mode: 'smtp' };
}
