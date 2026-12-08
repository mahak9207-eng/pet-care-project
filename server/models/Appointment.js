import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  bookingRef: { type: String, required: true },
  petId: { type: String, required: true },
  petName: { type: String, required: true },
  clinicId: { type: String, default: '' },
  clinicName: { type: String, required: true },
  veterinarian: { type: String, default: '' },
  service: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: {
    type: String,
    enum: ['Confirmed', 'Completed', 'Cancelled', 'Pending'],
    default: 'Confirmed'
  },
  notes: { type: String, default: '' },
  createdAtDate: { type: String, default: () => new Date().toISOString().split('T')[0] }
}, { timestamps: true });

export const Appointment = mongoose.model('Appointment', appointmentSchema);
