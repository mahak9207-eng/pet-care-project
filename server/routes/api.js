import express from 'express';
import { connectDB, getDbStatus } from '../config/db.js';
import { Pet } from '../models/Pet.js';
import { Clinic } from '../models/Clinic.js';
import { Appointment } from '../models/Appointment.js';
import { HealthRecord } from '../models/HealthRecord.js';
import { Reminder } from '../models/Reminder.js';
import { CareResource } from '../models/CareResource.js';
import { seedDatabase } from '../seedHelper.js';

const router = express.Router();

// Helper: lazily reconnect to MongoDB Atlas if initial startup connection failed (e.g., IP whitelist updated later)
const ensureDbConnected = async () => {
  if (getDbStatus().connected) return true;
  const connected = await connectDB();
  if (connected) {
    try {
      await seedDatabase({ force: false });
    } catch (err) {
      console.warn('Auto-seed after reconnect warning:', err.message);
    }
  }
  return connected;
};

// Middleware: Ensure MongoDB Atlas is connected before DB operations
const requireDb = async (req, res, next) => {
  await ensureDbConnected();
  const status = getDbStatus();
  if (!status.connected) {
    return res.status(503).json({
      success: false,
      message: status.error || 'MongoDB Atlas is not connected.',
      db: status
    });
  }
  next();
};

// Helper to normalize appointment date field for frontend compatibility
const formatAppointment = (doc) => {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    ...obj,
    createdAt: obj.createdAtDate || (obj.createdAt ? new Date(obj.createdAt).toISOString().split('T')[0] : '')
  };
};

// 0. Base /api overview route so opening /api in browser shows live status instead of "Cannot GET /api"
router.get('/', async (req, res) => {
  await ensureDbConnected();
  const db = getDbStatus();
  res.json({
    success: true,
    name: 'PetCare360 Express + MongoDB Atlas API',
    status: 'running',
    db,
    endpoints: [
      '/api/health',
      '/api/all',
      '/api/pets',
      '/api/clinics',
      '/api/appointments',
      '/api/health-records',
      '/api/reminders',
      '/api/resources',
      '/api/admin/summary'
    ]
  });
});

// 1. Health & MongoDB Atlas Status Endpoint (auto-retries Atlas if disconnected)
router.get('/health', async (req, res) => {
  await ensureDbConnected();
  const db = getDbStatus();
  res.json({
    success: true,
    server: 'PetCare360 Express API',
    timestamp: new Date().toISOString(),
    db
  });
});

// 2. Fetch ALL Collections in one request (used on frontend startup & Admin sync)
router.get('/all', requireDb, async (req, res) => {
  try {
    const [pets, clinics, appointments, healthRecords, reminders, careResources] = await Promise.all([
      Pet.find().sort({ createdAt: -1 }),
      Clinic.find().sort({ createdAt: 1 }),
      Appointment.find().sort({ createdAt: -1 }),
      HealthRecord.find().sort({ createdAt: -1 }),
      Reminder.find().sort({ createdAt: -1 }),
      CareResource.find().sort({ createdAt: -1 })
    ]);

    res.json({
      success: true,
      data: {
        pets,
        clinics,
        appointments: appointments.map(formatAppointment),
        healthRecords,
        reminders,
        careResources
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// PETS CRUD
// ==========================================
router.get('/pets', requireDb, async (req, res) => {
  try {
    const pets = await Pet.find().sort({ createdAt: -1 });
    res.json({ success: true, data: pets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/pets', requireDb, async (req, res) => {
  try {
    const pet = await Pet.create(req.body);
    res.status(201).json({ success: true, data: pet });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/pets/:id', requireDb, async (req, res) => {
  try {
    const updated = await Pet.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Pet not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/pets/:id', requireDb, async (req, res) => {
  try {
    const deleted = await Pet.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Pet not found' });
    res.json({ success: true, message: 'Pet deleted from MongoDB Atlas', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// CLINICS CRUD
// ==========================================
router.get('/clinics', requireDb, async (req, res) => {
  try {
    const clinics = await Clinic.find().sort({ createdAt: 1 });
    res.json({ success: true, data: clinics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/clinics', requireDb, async (req, res) => {
  try {
    const clinic = await Clinic.create(req.body);
    res.status(201).json({ success: true, data: clinic });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put('/clinics/:id', requireDb, async (req, res) => {
  try {
    const updated = await Clinic.findOneAndUpdate({ id: req.params.id }, req.body, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Clinic not found' });
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/clinics/:id', requireDb, async (req, res) => {
  try {
    const deleted = await Clinic.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Clinic not found' });
    res.json({ success: true, message: 'Clinic deleted from MongoDB Atlas', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// APPOINTMENTS CRUD
// ==========================================
router.get('/appointments', requireDb, async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json({ success: true, data: appointments.map(formatAppointment) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/appointments', requireDb, async (req, res) => {
  try {
    const payload = {
      ...req.body,
      createdAtDate: req.body.createdAt || new Date().toISOString().split('T')[0]
    };
    delete payload.createdAt;
    const appointment = await Appointment.create(payload);
    res.status(201).json({ success: true, data: formatAppointment(appointment) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.patch('/appointments/:id/status', requireDb, async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Appointment.findOneAndUpdate(
      { id: req.params.id },
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: formatAppointment(updated) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/appointments/:id', requireDb, async (req, res) => {
  try {
    const deleted = await Appointment.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, message: 'Appointment deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// HEALTH RECORDS CRUD
// ==========================================
router.get('/health-records', requireDb, async (req, res) => {
  try {
    const records = await HealthRecord.find().sort({ createdAt: -1 });
    res.json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/health-records', requireDb, async (req, res) => {
  try {
    const record = await HealthRecord.create(req.body);
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/health-records/:id', requireDb, async (req, res) => {
  try {
    const deleted = await HealthRecord.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Health record not found' });
    res.json({ success: true, message: 'Health record deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// REMINDERS CRUD
// ==========================================
router.get('/reminders', requireDb, async (req, res) => {
  try {
    const reminders = await Reminder.find().sort({ createdAt: -1 });
    res.json({ success: true, data: reminders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/reminders', requireDb, async (req, res) => {
  try {
    const reminder = await Reminder.create(req.body);
    res.status(201).json({ success: true, data: reminder });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.patch('/reminders/:id/toggle', requireDb, async (req, res) => {
  try {
    const existing = await Reminder.findOne({ id: req.params.id });
    if (!existing) return res.status(404).json({ success: false, message: 'Reminder not found' });
    existing.completed = !existing.completed;
    await existing.save();
    res.json({ success: true, data: existing });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/reminders/:id', requireDb, async (req, res) => {
  try {
    const deleted = await Reminder.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Reminder not found' });
    res.json({ success: true, message: 'Reminder deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// CARE RESOURCES CRUD
// ==========================================
router.get('/resources', requireDb, async (req, res) => {
  try {
    const resources = await CareResource.find().sort({ createdAt: -1 });
    res.json({ success: true, data: resources });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/resources', requireDb, async (req, res) => {
  try {
    const resource = await CareResource.create(req.body);
    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete('/resources/:id', requireDb, async (req, res) => {
  try {
    const deleted = await CareResource.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, message: 'Resource deleted', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// ADMIN SUMMARY & SEEDING
// ==========================================
router.get('/admin/summary', requireDb, async (req, res) => {
  try {
    const [petsCount, clinicsCount, appointmentsCount, healthRecordsCount, remindersCount, resourcesCount] = await Promise.all([
      Pet.countDocuments(),
      Clinic.countDocuments(),
      Appointment.countDocuments(),
      HealthRecord.countDocuments(),
      Reminder.countDocuments(),
      CareResource.countDocuments()
    ]);

    res.json({
      success: true,
      db: getDbStatus(),
      counts: {
        pets: petsCount,
        clinics: clinicsCount,
        appointments: appointmentsCount,
        healthRecords: healthRecordsCount,
        reminders: remindersCount,
        careResources: resourcesCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/admin/seed', requireDb, async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const seeded = await seedDatabase({ force });
    res.json({
      success: true,
      message: force ? 'MongoDB Atlas reset and re-seeded successfully' : 'Empty collections seeded successfully',
      seeded
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
