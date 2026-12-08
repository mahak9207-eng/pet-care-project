import { Pet } from './models/Pet.js';
import { Clinic } from './models/Clinic.js';
import { Appointment } from './models/Appointment.js';
import { HealthRecord } from './models/HealthRecord.js';
import { Reminder } from './models/Reminder.js';
import { CareResource } from './models/CareResource.js';
import {
  SEED_PETS,
  SEED_CLINICS,
  SEED_APPOINTMENTS,
  SEED_HEALTH_RECORDS,
  SEED_REMINDERS,
  SEED_RESOURCES
} from './seedData.js';

export const seedDatabase = async ({ force = false } = {}) => {
  const results = {};

  if (force || (await Pet.countDocuments()) === 0) {
    if (force) await Pet.deleteMany({});
    await Pet.insertMany(SEED_PETS);
    results.pets = SEED_PETS.length;
  }

  if (force || (await Clinic.countDocuments()) === 0) {
    if (force) await Clinic.deleteMany({});
    await Clinic.insertMany(SEED_CLINICS);
    results.clinics = SEED_CLINICS.length;
  }

  if (force || (await Appointment.countDocuments()) === 0) {
    if (force) await Appointment.deleteMany({});
    await Appointment.insertMany(SEED_APPOINTMENTS);
    results.appointments = SEED_APPOINTMENTS.length;
  }

  if (force || (await HealthRecord.countDocuments()) === 0) {
    if (force) await HealthRecord.deleteMany({});
    await HealthRecord.insertMany(SEED_HEALTH_RECORDS);
    results.healthRecords = SEED_HEALTH_RECORDS.length;
  }

  if (force || (await Reminder.countDocuments()) === 0) {
    if (force) await Reminder.deleteMany({});
    await Reminder.insertMany(SEED_REMINDERS);
    results.reminders = SEED_REMINDERS.length;
  }

  if (force || (await CareResource.countDocuments()) === 0) {
    if (force) await CareResource.deleteMany({});
    await CareResource.insertMany(SEED_RESOURCES);
    results.careResources = SEED_RESOURCES.length;
  }

  return results;
};
