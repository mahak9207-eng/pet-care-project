import mongoose from 'mongoose';

const vaccinationSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  dateGiven: { type: String, default: '' },
  nextDue: { type: String, default: '' },
  batch: { type: String, default: '' },
  status: { type: String, default: 'Up to Date' }
}, { _id: false });

const petSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  species: { type: String, required: true, default: 'Dog' },
  breed: { type: String, default: 'Mixed Breed' },
  age: { type: Number, default: 1 },
  gender: { type: String, default: 'Unknown' },
  weight: { type: String, default: 'N/A' },
  color: { type: String, default: 'Standard' },
  avatar: { type: String, default: '' },
  microchipId: { type: String, default: '' },
  primaryVet: { type: String, default: '' },
  allergies: { type: [String], default: [] },
  preferences: { type: [String], default: [] },
  careRoutines: {
    diet: { type: String, default: '' },
    exercise: { type: String, default: '' },
    medications: { type: String, default: '' },
    grooming: { type: String, default: '' }
  },
  vaccinations: { type: [vaccinationSchema], default: [] },
  notes: { type: String, default: '' }
}, { timestamps: true });

export const Pet = mongoose.model('Pet', petSchema);
