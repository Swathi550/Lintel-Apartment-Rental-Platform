import { z } from 'zod';
import { PROPERTY_TYPES } from '../models/Property.js';
import { REQUEST_STATUSES } from '../models/RentalRequest.js';

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password must be 72 characters or fewer.')
  .regex(/[A-Za-z]/, 'Password must contain a letter.')
  .regex(/[0-9]/, 'Password must contain a number.');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(160),
  password,
  role: z.enum(['Tenant', 'Landlord'], { errorMap: () => ({ message: 'Choose Tenant or Landlord.' }) }),
  phone: z.string().trim().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.').max(72),
});

const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => /^https?:\/\//.test(v) || v.startsWith('/uploads/'), 'Image must be an http(s) URL or an uploaded file.');

export const propertySchema = z.object({
  title: z.string().trim().min(3, 'Title needs at least 3 characters.').max(120),
  description: z.string().trim().max(2000).optional().default(''),
  location: z.string().trim().min(2, 'Enter a city or locality.').max(120),
  address: z.string().trim().max(200).optional(),
  price: z.coerce.number({ invalid_type_error: 'Enter the monthly rent.' }).min(0).max(100000000),
  bedrooms: z.coerce.number().int().min(0).max(10).optional().default(1),
  bathrooms: z.coerce.number().int().min(0).max(10).optional().default(1),
  areaSqFt: z.coerce.number().min(0).max(100000).optional(),
  propertyType: z.enum(PROPERTY_TYPES).optional().default('Apartment'),
  amenities: z.array(z.string().trim().min(1).max(40)).max(20).optional().default([]),
  images: z.array(imageUrl).max(8).optional().default([]),
  available: z.boolean().optional().default(true),
});
export const propertyUpdateSchema = propertySchema.partial();

export const propertyQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  location: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  propertyType: z.enum(PROPERTY_TYPES).optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc']).optional().default('newest'),
});

export const createRequestSchema = z.object({
  propertyId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid property id.'),
  message: z.string().trim().max(600).optional().default(''),
  moveInDate: z.coerce.date().optional(),
});

export const requestStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES.filter((s) => s !== 'Pending'), {
    errorMap: () => ({ message: 'Status must be Accepted or Rejected.' }),
  }),
});

export const requestListQuerySchema = z.object({ status: z.enum(REQUEST_STATUSES).optional() });

export const preferencesSchema = z.object({
  locations: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
  propertyTypes: z.array(z.enum(PROPERTY_TYPES)).max(5).default([]),
  minPrice: z.coerce.number().min(0).optional().nullable(),
  maxPrice: z.coerce.number().min(0).optional().nullable(),
  bedrooms: z.coerce.number().int().min(0).max(10).optional().nullable(),
});

export const descriptionSchema = z.object({
  keywords: z.union([z.string(), z.array(z.string())]).transform((v) =>
    (Array.isArray(v) ? v : v.split(/[,\n]/)).map((s) => s.trim()).filter(Boolean)
  ).pipe(z.array(z.string().max(60)).min(1, 'Add at least one keyword.').max(15)),
  title: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  propertyType: z.string().trim().max(30).optional(),
  bedrooms: z.coerce.number().int().min(0).max(10).optional(),
  price: z.coerce.number().min(0).optional(),
});
