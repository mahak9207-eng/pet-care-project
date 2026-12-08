import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { seedDatabase } from './seedHelper.js';
import apiRoutes from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration: allow localhost dev and deployed Render frontend
const allowedOrigins = (process.env.CLIENT_URL || '*')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // permissive for student/demo deployments
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '5mb' }));

// Root status endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'PetCare360 MongoDB Atlas Backend API',
    status: 'running',
    endpoints: [
      '/api/health',
      '/api/all',
      '/api/pets',
      '/api/clinics',
      '/api/appointments',
      '/api/health-records',
      '/api/reminders',
      '/api/resources',
      '/api/admin/summary',
      '/api/admin/seed'
    ]
  });
});

// Mount API routes
app.use('/api', apiRoutes);

// Start server & connect to MongoDB Atlas
const startServer = async () => {
  const connected = await connectDB();
  if (connected) {
    try {
      const seeded = await seedDatabase({ force: false });
      if (Object.keys(seeded).length > 0) {
        console.log('🌱 [MongoDB Atlas] Auto-seeded empty collections:', seeded);
      }
    } catch (err) {
      console.error('⚠️  Auto-seed warning:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`🚀 PetCare360 Backend running on http://localhost:${PORT}`);
  });
};

startServer();
