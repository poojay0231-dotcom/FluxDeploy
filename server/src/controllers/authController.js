import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { AppError } from '../utils/errors.js';
import { assertPasswordResetDeliveryAvailable, sendPasswordResetEmail } from '../services/authEmailService.js';

const passwordSchema = z.string().min(8).max(72).refine(
  (password) => Buffer.byteLength(password, 'utf8') <= 72,
  'Password must be at most 72 UTF-8 bytes'
);
const registerSchema = z.object({
  organizationName: z.string().trim().min(2).max(100),
  organizationIdentifier: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(50),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: passwordSchema
});

const loginSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase()),
  password: z.string().min(1)
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email().transform((email) => email.toLowerCase())
});

const resetPasswordSchema = z.object({
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  password: passwordSchema
});

const resetResponseMessage = 'If an account matches this email, reset instructions are available through the configured delivery channel. In development, check the server log.';

function getResetSettings() {
  const ttlMinutes = Number(process.env.PASSWORD_RESET_TTL_MINUTES || 30);
  if (!Number.isInteger(ttlMinutes) || ttlMinutes < 1 || ttlMinutes > 1440) {
    throw new AppError('PASSWORD_RESET_TTL_MINUTES must be between 1 and 1440', 500, 'INVALID_RESET_CONFIGURATION');
  }
  let clientUrl;
  try {
    clientUrl = new URL(process.env.CLIENT_URL || 'http://localhost:5173');
  } catch {
    throw new AppError('CLIENT_URL must be a valid absolute URL', 500, 'INVALID_CLIENT_URL');
  }
  if (!['http:', 'https:'].includes(clientUrl.protocol) || clientUrl.username || clientUrl.password) {
    throw new AppError('CLIENT_URL must use HTTP or HTTPS and cannot include credentials', 500, 'INVALID_CLIENT_URL');
  }
  return { ttlMinutes, clientUrl };
}

function signToken(user) {
  return jwt.sign(
    { role: user.role, organization: String(user.organization), authVersion: user.authVersion || 0 },
    process.env.JWT_SECRET,
    { subject: String(user._id), expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

export async function register(req, res) {
  const input = registerSchema.parse(req.body);
  if (await User.exists({ email: input.email })) {
    throw new AppError('An account with this email already exists', 409, 'EMAIL_ALREADY_REGISTERED');
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  const organization = await Organization.create({
    name: input.organizationName,
    identifier: input.organizationIdentifier
  });
  let user;
  try {
    user = await User.create({
      organization: organization._id,
      name: input.name,
      email: input.email,
      passwordHash,
      role: 'ADMIN'
    });
  } catch (error) {
    try {
      await Organization.deleteOne({ _id: organization._id });
    } catch (cleanupError) {
      console.error('Failed to remove organization after user registration failed:', cleanupError.message);
    }
    if (error.code === 11000 && (error.keyPattern?.email || error.keyValue?.email)) {
      throw new AppError('An account with this email already exists', 409, 'EMAIL_ALREADY_REGISTERED');
    }
    throw error;
  }
  res.status(201).json({
    success: true,
    data: {
      token: signToken(user),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      organization: { id: organization.id, name: organization.name, identifier: organization.identifier }
    }
  });
}

export async function login(req, res) {
  const input = loginSchema.parse(req.body);
  const user = await User.findOne({ email: input.email.toLowerCase(), active: true }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  const organization = await Organization.findById(user.organization);
  res.json({
    success: true,
    data: {
      token: signToken(user),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      organization: organization ? { id: organization.id, name: organization.name, identifier: organization.identifier } : null
    }
  });
}

export async function forgotPassword(req, res) {
  const input = forgotPasswordSchema.parse(req.body);
  assertPasswordResetDeliveryAvailable();
  const { ttlMinutes, clientUrl } = getResetSettings();
  const user = await User.findOne({ email: input.email, active: true });
  if (user) {
    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
    await User.updateOne({ _id: user._id }, {
      $set: { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: expiresAt }
    });
    const resetUrl = new URL(`/reset-password/${rawToken}`, clientUrl).toString();
    try {
      await sendPasswordResetEmail({ to: user.email, resetUrl });
    } catch (error) {
      console.error('Password reset email delivery failed:', error.message);
    }
  }
  res.status(202).json({ success: true, data: { message: resetResponseMessage } });
}

export async function resetPassword(req, res) {
  const input = resetPasswordSchema.parse(req.body);
  const tokenHash = createHash('sha256').update(input.token).digest('hex');
  const now = new Date();
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.findOneAndUpdate({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: now },
    active: true
  }, {
    $set: { passwordHash, passwordChangedAt: now },
    $inc: { authVersion: 1 },
    $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 }
  }, { new: true, runValidators: true });
  if (!user) throw new AppError('This reset link is invalid or has expired', 400, 'INVALID_RESET_TOKEN');
  res.json({ success: true, data: { passwordReset: true } });
}

export async function me(req, res) {
  const organization = await Organization.findById(req.organizationId);
  res.json({
    success: true,
    data: {
      user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role },
      organization: organization ? { id: organization.id, name: organization.name, identifier: organization.identifier } : null
    }
  });
}
