import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import mongoose from 'mongoose';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const signToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    algorithm: 'HS256',
  });

/** Verifies the Bearer token and attaches the current user to req.user. */
export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Authentication required.');
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Your session is invalid or has expired. Please sign in again.');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError(401, 'This account no longer exists.');
  req.user = user;
  next();
});

/** Role gate: allows only the listed roles. */
export const requireRole =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, `Only ${roles.join(' or ')} accounts can do this.`));
    }
    next();
  };

/**
 * Ownership gate: the authenticated Landlord must own the property named by
 * req.params[param]. Attaches the property to req.property.
 */
export const ownsProperty = (param = 'id') =>
  asyncHandler(async (req, _res, next) => {
    const id = req.params[param];
    if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'Invalid property id.');
    const property = await Property.findById(id);
    if (!property) throw new AppError(404, 'Property not found.');
    if (req.user.role !== 'Landlord' || property.landlord.toString() !== req.user._id.toString()) {
      throw new AppError(403, 'You can only manage properties that you own.');
    }
    req.property = property;
    next();
  });
