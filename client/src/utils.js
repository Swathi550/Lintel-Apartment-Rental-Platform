const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
export const money = (n) => inr.format(n);
export const bedLabel = (n) => (n === 0 ? 'Studio' : `${n} bed${n > 1 ? 's' : ''}`);
export const dateLabel = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const AMENITY_SUGGESTIONS = ['Lift', 'Parking', 'Gym', 'Pool', 'Garden', 'Furnished', 'Pet friendly', 'Power backup', 'Security', 'Sea view', 'Terrace', 'Wi-Fi'];
export const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Studio', 'Penthouse'];
