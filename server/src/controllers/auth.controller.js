import User from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  if (await User.exists({ email })) throw new AppError(409, 'An account with this email already exists.');
  const user = await User.create({ name, email, password, role, phone });
  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password to avoid account enumeration
  if (!user || !(await user.comparePassword(password))) throw new AppError(401, 'Incorrect email or password.');
  res.json({ token: signToken(user), user });
});

export const me = (req, res) => res.json({ user: req.user });

export const updatePreferences = asyncHandler(async (req, res) => {
  const { minPrice, maxPrice } = req.body;
  if (minPrice != null && maxPrice != null && minPrice > maxPrice) throw new AppError(400, 'Minimum price cannot exceed maximum price.');
  req.user.preferences = {
    ...req.body,
    minPrice: minPrice ?? undefined,
    maxPrice: maxPrice ?? undefined,
    bedrooms: req.body.bedrooms ?? undefined,
  };
  await req.user.save();
  res.json({ user: req.user });
});
