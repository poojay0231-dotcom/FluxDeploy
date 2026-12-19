import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError } from '../utils/errors.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findOne({ _id: payload.sub, organization: payload.organization, active: true }).select('+passwordHash +passwordChangedAt');
    if (!user) throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
    const tokenVersion = payload.authVersion;
    const currentVersion = user.authVersion || 0;
    const legacyTokenInvalidated = tokenVersion === undefined && user.passwordChangedAt
      && payload.iat <= Math.floor(user.passwordChangedAt.getTime() / 1000);
    if ((tokenVersion !== undefined && tokenVersion !== currentVersion) || legacyTokenInvalidated) {
      throw new AppError('Invalid or expired token', 401, 'UNAUTHORIZED');
    }
    req.user = user;
    req.organizationId = user.organization;
    next();
  } catch (error) {
    next(error instanceof jwt.JsonWebTokenError
      ? new AppError('Invalid or expired token', 401, 'UNAUTHORIZED')
      : error);
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions', 403, 'FORBIDDEN'));
    }
    next();
  };
}
