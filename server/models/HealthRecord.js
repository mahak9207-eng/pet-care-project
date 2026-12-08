import mongoose from 'mongoose';

const prescriptionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dose: { type: String, default: '' },
  duration: { type: String, default: '' }
}, { _id: false });

const healthRecordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  petId: { type: String, required: true },
  petName: { type: String, required: true },
  date: { type: String, required: true },
  category: { type: String, required: true },
  clinic: { type: String, default: '' },
  veterinarian: { type: String, default: '' },
  vitalStats: {
    weight: { type: String, default: '' },
    temperature: { type: String, default: '' },
    heartRate: { type: String, default: '' },
    respiration: { type: String, default: '' }
  },
  diagnosisNotes: { type: String, required: true },
  prescriptions: { type: [prescriptionSchema], default: [] },
  followUp: { type: String, default: '' }
}, { timestamps: true });

export const HealthRecord = mongoose.model('HealthRecord', healthRecordSchema);
