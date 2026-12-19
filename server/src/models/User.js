import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

export const ROLES = ['Tenant', 'Landlord'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    phone: { type: String, trim: true, maxlength: 20 },
    // Used by the recommendation engine (tenants only)
    preferences: {
      locations: { type: [String], default: [] },
      propertyTypes: { type: [String], default: [] },
      minPrice: { type: Number, min: 0 },
      maxPrice: { type: Number, min: 0 },
      bedrooms: { type: Number, min: 0, max: 10 },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function compare(plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
