import fs from 'node:fs/promises';
import path from 'node:path';
import Property from '../models/Property.js';
import RentalRequest from '../models/RentalRequest.js';
import mongoose from 'mongoose';
import { AppError, asyncHandler } from '../utils/AppError.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTS = { newest: { createdAt: -1 }, price_asc: { price: 1 }, price_desc: { price: -1 } };

// PUBLIC: all available properties, optional server-side filters
export const listProperties = asyncHandler(async (req, res) => {
  const { q, location, minPrice, maxPrice, bedrooms, propertyType, sort } = req.validatedQuery;
  const filter = { available: true };
  if (location) filter.location = new RegExp(escapeRegex(location), 'i');
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: rx }, { location: rx }, { address: rx }];
  }
  if (minPrice != null || maxPrice != null) {
    filter.price = {};
    if (minPrice != null) filter.price.$gte = minPrice;
    if (maxPrice != null) filter.price.$lte = maxPrice;
  }
  if (bedrooms != null) filter.bedrooms = { $gte: bedrooms };
  if (propertyType) filter.propertyType = propertyType;
  const properties = await Property.find(filter).sort(SORTS[sort]).populate('landlord', 'name').lean();
  res.json({ count: properties.length, properties });
});

export const getProperty = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(400, 'Invalid property id.');
  const property = await Property.findById(req.params.id).populate('landlord', 'name').lean();
  if (!property) throw new AppError(404, 'Property not found.');
  res.json({ property });
});

// LANDLORD: own listings (including unavailable) with request counts
export const myListings = asyncHandler(async (req, res) => {
  const properties = await Property.find({ landlord: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await RentalRequest.aggregate([
    { $match: { property: { $in: properties.map((p) => p._id) } } },
    { $group: { _id: { property: '$property', status: '$status' }, n: { $sum: 1 } } },
  ]);
  const byProp = new Map();
  for (const c of counts) {
    const k = c._id.property.toString();
    byProp.set(k, { ...(byProp.get(k) || {}), [c._id.status]: c.n });
  }
  res.json({ properties: properties.map((p) => ({ ...p, requestCounts: byProp.get(p._id.toString()) || {} })) });
});

export const createProperty = asyncHandler(async (req, res) => {
  const property = await Property.create({ ...req.body, landlord: req.user._id });
  res.status(201).json({ property });
});

export const updateProperty = asyncHandler(async (req, res) => {
  Object.assign(req.property, req.body); // req.property set by ownsProperty
  await req.property.save();
  res.json({ property: req.property });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  await RentalRequest.deleteMany({ property: req.property._id });
  await req.property.deleteOne();
  // Best-effort cleanup of uploaded files that belonged to this property
  await Promise.all(
    (req.property.images || [])
      .filter((u) => u.startsWith('/uploads/'))
      .map((u) => fs.unlink(path.join(UPLOAD_DIR, path.basename(u))).catch(() => {}))
  );
  res.json({ message: 'Property deleted.' });
});

export const uploadImages = (req, res) => {
  if (!req.files?.length) throw new AppError(400, 'Choose at least one image.');
  res.status(201).json({ urls: req.files.map((f) => `/uploads/${f.filename}`) });
};
