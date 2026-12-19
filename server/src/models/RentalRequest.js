import mongoose from 'mongoose';

export const REQUEST_STATUSES = ['Pending', 'Accepted', 'Rejected'];

const rentalRequestSchema = new mongoose.Schema(
  {
    tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    status: { type: String, enum: REQUEST_STATUSES, default: 'Pending', index: true },
    message: { type: String, trim: true, maxlength: 600, default: '' },
    moveInDate: { type: Date },
  },
  { timestamps: true }
);

// A tenant can only have one request per property
rentalRequestSchema.index({ tenant: 1, property: 1 }, { unique: true });

rentalRequestSchema.set('toJSON', {
  transform(_d, ret) {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('RentalRequest', rentalRequestSchema);
