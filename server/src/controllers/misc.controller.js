import Property from '../models/Property.js';
import RentalRequest from '../models/RentalRequest.js';
import { asyncHandler } from '../utils/AppError.js';
import { generateDescription } from '../services/gemini.js';
import { recommend } from '../services/recommender.js';

export const aiDescription = asyncHandler(async (req, res) => {
  const description = await generateDescription(req.body);
  res.json({ description });
});

export const recommendations = asyncHandler(async (req, res) => {
  const [properties, interactions] = await Promise.all([
    Property.find({}).lean(),
    RentalRequest.find({}, 'tenant property status').lean(),
  ]);
  const results = recommend({
    properties,
    interactions,
    tenantId: req.user._id,
    preferences: req.user.preferences?.toObject ? req.user.preferences.toObject() : req.user.preferences,
    limit: 6,
  });
  res.json({
    recommendations: results.map((r) => ({ ...r.property, score: r.score, strategy: r.strategy, reasons: r.reasons })),
  });
});
