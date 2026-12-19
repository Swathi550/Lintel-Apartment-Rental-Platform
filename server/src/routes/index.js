import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect, requireRole, ownsProperty } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { upload } from '../middleware/upload.js';
import * as S from '../utils/schemas.js';
import * as auth from '../controllers/auth.controller.js';
import * as prop from '../controllers/property.controller.js';
import * as req_ from '../controllers/request.controller.js';
import * as misc from '../controllers/misc.controller.js';

const limiter = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message }, skip: () => process.env.NODE_ENV === 'test' });

const authLimiter = limiter(15 * 60 * 1000, 30, 'Too many attempts. Try again in a few minutes.');
const aiLimiter = limiter(60 * 1000, 10, 'Too many AI requests. Wait a minute and try again.');

const router = Router();

// ---- Auth ----
router.post('/auth/register', authLimiter, validate(S.registerSchema), auth.register);
router.post('/auth/login', authLimiter, validate(S.loginSchema), auth.login);
router.get('/auth/me', protect, auth.me);
router.put('/auth/preferences', protect, requireRole('Tenant'), validate(S.preferencesSchema), auth.updatePreferences);

// ---- Properties ----
router.get('/properties', validate(S.propertyQuerySchema, 'query'), prop.listProperties); // public
router.get('/properties/mine', protect, requireRole('Landlord'), prop.myListings);        // must precede /:id
router.get('/properties/:id', prop.getProperty);                                          // public
router.post('/properties', protect, requireRole('Landlord'), validate(S.propertySchema), prop.createProperty);
router.put('/properties/:id', protect, ownsProperty(), validate(S.propertyUpdateSchema), prop.updateProperty);
router.delete('/properties/:id', protect, ownsProperty(), prop.deleteProperty);
router.get('/properties/:id/requests', protect, requireRole('Landlord'), ownsProperty(), req_.requestsForProperty);

// ---- Rental requests ----
router.post('/requests', protect, requireRole('Tenant'), validate(S.createRequestSchema), req_.createRequest);
router.get('/requests/mine', protect, requireRole('Tenant'), req_.myRequests);
router.get('/requests/my-properties', protect, requireRole('Landlord'), validate(S.requestListQuerySchema, 'query'), req_.requestsForMyProperties);
router.patch('/requests/:id', protect, requireRole('Landlord'), validate(S.requestStatusSchema), req_.updateRequestStatus);
router.delete('/requests/:id', protect, requireRole('Tenant'), req_.withdrawRequest);

// ---- Uploads ----
router.post('/uploads', protect, requireRole('Landlord'), upload.array('images', 6), prop.uploadImages);

// ---- AI ----
router.post('/ai/description', protect, requireRole('Landlord'), aiLimiter, validate(S.descriptionSchema), misc.aiDescription);
router.get('/recommendations', protect, requireRole('Tenant'), misc.recommendations);

export default router;
