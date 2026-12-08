import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seedHelper.js';

dotenv.config();

const run = async () => {
  const ok = await connectDB();
  if (!ok) {
    console.error('Cannot seed without a valid MONGODB_URI in server/.env');
    process.exit(1);
  }
  const inserted = await seedDatabase({ force: true });
  console.log('✅ MongoDB Atlas seeded with Indian PetCare360 data:', inserted);
  process.exit(0);
};

run();
