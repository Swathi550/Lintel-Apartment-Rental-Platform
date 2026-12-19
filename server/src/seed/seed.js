import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Property from '../models/Property.js';
import RentalRequest from '../models/RentalRequest.js';

const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;

const PASSWORD = 'Password123';

const landlords = [
  { name: 'Meera Nair', email: 'meera@landlord.test', role: 'Landlord', phone: '+91 98470 11223' },
  { name: 'Arjun Menon', email: 'arjun@landlord.test', role: 'Landlord', phone: '+91 98950 44556' },
];
const tenants = [
  { name: 'Swathi P', email: 'swathi@tenant.test', role: 'Tenant', preferences: { locations: ['Kochi'], propertyTypes: ['Apartment'], maxPrice: 40000 } },
  { name: 'Rohan Das', email: 'rohan@tenant.test', role: 'Tenant' },
  { name: 'Ananya Iyer', email: 'ananya@tenant.test', role: 'Tenant' },
  { name: 'Kabir Shah', email: 'kabir@tenant.test', role: 'Tenant' },
];

const listings = (m, a) => [
  { landlord: m, title: 'Marine Drive Corner Residence', location: 'Kochi', address: 'Marine Drive, Ernakulam', price: 38000, bedrooms: 2, bathrooms: 2, areaSqFt: 1180, propertyType: 'Apartment', amenities: ['Sea view', 'Lift', 'Parking', 'Gym'],
    description: 'A bright corner apartment on the Marine Drive promenade with wraparound windows facing the backwaters. Two generous bedrooms, a compact teak-trimmed kitchen and a balcony made for evening tea. Covered parking and a lift mean daily life stays easy.', images: [U('photo-1502672260266-1c1ef2d93688'), U('photo-1484154218962-a197022b5858')] },
  { landlord: m, title: 'Fort Kochi Heritage Home', location: 'Kochi', address: 'Princess Street, Fort Kochi', price: 52000, bedrooms: 3, bathrooms: 3, areaSqFt: 2100, propertyType: 'House', amenities: ['Courtyard', 'Parking', 'Furnished', 'Garden'],
    description: 'A restored colonial home steps from Fort Kochi’s cafés and galleries, with an inner courtyard, high timber ceilings and three en-suite bedrooms. Furnished with period pieces and a private garden at the back.', images: [U('photo-1564013799919-ab600027ffc6'), U('photo-1600585154340-be6161a56a0c')] },
  { landlord: m, title: 'Kakkanad Studio near Infopark', location: 'Kochi', address: 'Kakkanad, Ernakulam', price: 16500, bedrooms: 0, bathrooms: 1, areaSqFt: 480, propertyType: 'Studio', amenities: ['Lift', 'Wi-Fi', 'Furnished', 'Gym'],
    description: 'A tidy furnished studio ten minutes from Infopark, with fibre internet, a full-height wardrobe and building gym access. Ideal for one person who wants a short commute and no setup.', images: [U('photo-1522708323590-d24dbb6b0267')] },
  { landlord: m, title: 'Indiranagar Garden-Level Flat', location: 'Bengaluru', address: '12th Main, Indiranagar', price: 46000, bedrooms: 2, bathrooms: 2, areaSqFt: 1050, propertyType: 'Apartment', amenities: ['Garden', 'Parking', 'Pet friendly', 'Power backup'],
    description: 'A ground-floor flat opening onto a shared garden in the middle of Indiranagar. Two airy bedrooms, reliable power backup and room for a pet. Restaurants and the metro are a short walk away.', images: [U('photo-1493809842364-78817add7ffb'), U('photo-1560448204-e02f11c3d0e2')] },
  { landlord: m, title: 'Whitefield Skyline Penthouse', location: 'Bengaluru', address: 'ITPL Main Road, Whitefield', price: 92000, bedrooms: 4, bathrooms: 4, areaSqFt: 3200, propertyType: 'Penthouse', amenities: ['Terrace', 'Pool', 'Gym', 'Parking', 'Concierge'],
    description: 'A full-floor penthouse with a private terrace, four bedrooms and uninterrupted views across Whitefield. Residents share a pool, gym and concierge desk, and two covered parking bays come with the home.', images: [U('photo-1512917774080-9991f1c4c750'), U('photo-1613490493576-7fde63acd811')] },
  { landlord: m, title: 'HSR Layout Two-Bedroom', location: 'Bengaluru', address: 'Sector 2, HSR Layout', price: 34000, bedrooms: 2, bathrooms: 2, areaSqFt: 980, propertyType: 'Apartment', amenities: ['Lift', 'Parking', 'Power backup'],
    description: 'A practical two-bedroom in a quiet HSR Layout lane, with a lift, parking and power backup. Close to schools, parks and the main road.', images: [U('photo-1545324418-cc1a3fa10c00')] },
  { landlord: a, title: 'Adyar Riverside Villa', location: 'Chennai', address: 'Gandhi Nagar, Adyar', price: 78000, bedrooms: 4, bathrooms: 4, areaSqFt: 2800, propertyType: 'Villa', amenities: ['Garden', 'Parking', 'Pool', 'Security'],
    description: 'A four-bedroom villa near the Adyar river with a lawn, a private pool and round-the-clock gate security. Spacious living and dining areas open to the garden.', images: [U('photo-1600607687939-ce8a6c25118c'), U('photo-1600585154340-be6161a56a0c')] },
  { landlord: a, title: 'T. Nagar Compact Apartment', location: 'Chennai', address: 'Usman Road, T. Nagar', price: 28000, bedrooms: 1, bathrooms: 1, areaSqFt: 640, propertyType: 'Apartment', amenities: ['Lift', 'Furnished', 'Security'],
    description: 'A furnished one-bedroom in the centre of T. Nagar with a lift and building security. Shops, transport and eateries are all within walking distance.', images: [U('photo-1505693416388-ac5ce068fe85')] },
  { landlord: a, title: 'Bandra Sea-Facing Two-Bedroom', location: 'Mumbai', address: 'Carter Road, Bandra West', price: 125000, bedrooms: 2, bathrooms: 2, areaSqFt: 1100, propertyType: 'Apartment', amenities: ['Sea view', 'Lift', 'Gym', 'Parking', 'Concierge'],
    description: 'A sea-facing two-bedroom on Carter Road with floor-to-ceiling windows, a gym and concierge service. A rare chance to live on the Bandra promenade.', images: [U('photo-1512917774080-9991f1c4c750')] },
  { landlord: a, title: 'Powai Lakeside Studio', location: 'Mumbai', address: 'Hiranandani Gardens, Powai', price: 48000, bedrooms: 0, bathrooms: 1, areaSqFt: 520, propertyType: 'Studio', amenities: ['Lake view', 'Gym', 'Pool', 'Security'],
    description: 'A lake-view studio inside a gated Powai complex with a pool and gym. Efficient layout, plenty of light and everyday needs close by.', images: [U('photo-1522708323590-d24dbb6b0267')] },
  { landlord: a, title: 'Thrissur Family Home', location: 'Thrissur', address: 'Ayyanthole', price: 24000, bedrooms: 3, bathrooms: 2, areaSqFt: 1600, propertyType: 'House', amenities: ['Garden', 'Parking', 'Pet friendly'],
    description: 'A three-bedroom family home with a garden and parking in the quiet Ayyanthole neighbourhood. Pets are welcome, and schools are a short drive away.', images: [U('photo-1564013799919-ab600027ffc6')] },
  { landlord: m, title: 'Edappally Modern Flat', location: 'Kochi', address: 'Edappally, Ernakulam', price: 27000, bedrooms: 2, bathrooms: 2, areaSqFt: 950, propertyType: 'Apartment', amenities: ['Lift', 'Parking', 'Gym', 'Power backup'],
    description: 'A modern two-bedroom in Edappally with a lift, parking and building gym. Lulu Mall and the metro are minutes away.', images: [U('photo-1560448204-e02f11c3d0e2')] },
];

async function run() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Property.deleteMany({}), RentalRequest.deleteMany({})]);
  const mk = async (u) => new User({ ...u, password: PASSWORD }).save();
  const [m, a] = await Promise.all(landlords.map(mk));
  const [swathi, rohan, ananya, kabir] = await Promise.all(tenants.map(mk));
  const props = await Property.insertMany(listings(m._id, a._id));
  const p = (title) => props.find((x) => x.title.startsWith(title))._id;

  // Interaction history feeds the collaborative-filtering signal
  const reqs = [
    [rohan, 'Marine Drive', 'Accepted'], [rohan, 'Edappally', 'Pending'], [rohan, 'Kakkanad', 'Rejected'],
    [ananya, 'Marine Drive', 'Pending'], [ananya, 'Edappally', 'Accepted'], [ananya, 'Fort Kochi', 'Pending'],
    [kabir, 'Indiranagar', 'Accepted'], [kabir, 'HSR', 'Pending'], [kabir, 'Whitefield', 'Rejected'],
    [swathi, 'Kakkanad', 'Pending'],
  ];
  await RentalRequest.insertMany(reqs.map(([t, title, status]) => ({ tenant: t._id, property: p(title), status, message: 'I am interested in this property and can move in next month.' })));

  console.log(`Seeded ${props.length} properties, ${reqs.length} requests.`);
  console.log('Demo accounts (password: Password123): meera@landlord.test, arjun@landlord.test, swathi@tenant.test, rohan@tenant.test');
  await mongoose.disconnect();
}
run().catch((e) => { console.error(e); process.exit(1); });
