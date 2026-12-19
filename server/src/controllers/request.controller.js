import Property from '../models/Property.js';
import RentalRequest from '../models/RentalRequest.js';
import { AppError, asyncHandler } from '../utils/AppError.js';

const populateFull = [
  { path: 'tenant', select: 'name email phone' },
  { path: 'property', select: 'title location price images landlord' },
];

// TENANT: submit a rental request
export const createRequest = asyncHandler(async (req, res) => {
  const { propertyId, message, moveInDate } = req.body;
  const property = await Property.findById(propertyId);
  if (!property) throw new AppError(404, 'Property not found.');
  if (!property.available) throw new AppError(400, 'This property is no longer available.');
  if (await RentalRequest.exists({ tenant: req.user._id, property: property._id })) {
    throw new AppError(409, 'You have already requested this property.');
  }
  const request = await RentalRequest.create({ tenant: req.user._id, property: property._id, message, moveInDate });
  res.status(201).json({ request });
});

// TENANT: own requests
export const myRequests = asyncHandler(async (req, res) => {
  const requests = await RentalRequest.find({ tenant: req.user._id })
    .sort({ createdAt: -1 })
    .populate('property', 'title location price images available')
    .lean();
  res.json({ requests });
});

// TENANT: withdraw a pending request
export const withdrawRequest = asyncHandler(async (req, res) => {
  const request = await RentalRequest.findById(req.params.id);
  if (!request) throw new AppError(404, 'Request not found.');
  if (request.tenant.toString() !== req.user._id.toString()) throw new AppError(403, 'You can only withdraw your own requests.');
  if (request.status !== 'Pending') throw new AppError(400, 'Only pending requests can be withdrawn.');
  await request.deleteOne();
  res.json({ message: 'Request withdrawn.' });
});

// LANDLORD: requests for properties THEY own. Ownership is enforced in the query itself.
export const requestsForMyProperties = asyncHandler(async (req, res) => {
  const owned = await Property.find({ landlord: req.user._id }).distinct('_id');
  const filter = { property: { $in: owned } };
  const { status } = req.validatedQuery;
  if (status) filter.status = status;
  const requests = await RentalRequest.find(filter).sort({ createdAt: -1 }).populate(populateFull).lean();
  res.json({ count: requests.length, requests });
});

// LANDLORD: requests for one specific property (ownsProperty middleware guards it)
export const requestsForProperty = asyncHandler(async (req, res) => {
  const requests = await RentalRequest.find({ property: req.property._id }).sort({ createdAt: -1 }).populate(populateFull).lean();
  res.json({ count: requests.length, requests });
});

// LANDLORD: accept / reject a request for an owned property
export const updateRequestStatus = asyncHandler(async (req, res) => {
  const request = await RentalRequest.findById(req.params.id);
  if (!request) throw new AppError(404, 'Request not found.');
  const property = await Property.findById(request.property);
  if (!property || property.landlord.toString() !== req.user._id.toString()) {
    throw new AppError(403, 'You can only manage requests for properties that you own.');
  }
  if (request.status !== 'Pending') throw new AppError(400, `This request was already ${request.status.toLowerCase()}.`);
  request.status = req.body.status;
  await request.save();
  await request.populate(populateFull);
  res.json({ request });
});
