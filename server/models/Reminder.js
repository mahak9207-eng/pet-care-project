import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  petId: { type: String, required: true },
  petName: { type: String, required: true },
  title: { type: String, required: true },
  dueDate: { type: String, required: true },
  category: { type: String, default: 'Routine Care' },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  completed: { type: Boolean, default: false },
  description: { type: String, default: '' }
}, { timestamps: true });

export const Reminder = mongoose.model('Reminder', reminderSchema);
