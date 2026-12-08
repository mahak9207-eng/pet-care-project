import mongoose from 'mongoose';

const clinicSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  specialties: { type: [String], default: ['General Practice'] },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 50 },
  city: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  image: { type: String, default: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?auto=format&fit=crop&w=700&q=80' },
  leadDoctor: { type: String, required: true },
  consultationFee: { type: Number, required: true, default: 600 },
  openHours: { type: String, default: 'Mon - Sat: 9:00 AM - 7:00 PM' },
  badge: { type: String, default: 'Verified Clinic' },
  availableSlots: { type: [String], default: ['09:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'] },
  features: { type: [String], default: ['In-House Pharmacy', 'Digital Diagnostics'] }
}, { timestamps: true });

export const Clinic = mongoose.model('Clinic', clinicSchema);
