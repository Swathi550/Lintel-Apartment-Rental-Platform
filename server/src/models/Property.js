import mongoose from 'mongoose';

export const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Studio', 'Penthouse'];

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    location: { type: String, required: true, trim: true, maxlength: 120, index: true },
    address: { type: String, trim: true, maxlength: 200 },
    price: { type: Number, required: true, min: 0, index: true }, // monthly rent, INR
    bedrooms: { type: Number, min: 0, max: 10, default: 1 },
    bathrooms: { type: Number, min: 0, max: 10, default: 1 },
    areaSqFt: { type: Number, min: 0 },
    propertyType: { type: String, enum: PROPERTY_TYPES, default: 'Apartment' },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    available: { type: Boolean, default: true, index: true },
    landlord: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

propertySchema.set('toJSON', {
  transform(_d, ret) {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Property', propertySchema);
