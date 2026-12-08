import mongoose from 'mongoose';

const careResourceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, default: 'Preventive Health' },
  author: { type: String, default: 'Dr. Rajesh Sharma, MVSc' },
  readTime: { type: String, default: '4 min read' },
  summary: { type: String, required: true },
  content: { type: String, required: true },
  tags: { type: [String], default: [] }
}, { timestamps: true });

export const CareResource = mongoose.model('CareResource', careResourceSchema);
