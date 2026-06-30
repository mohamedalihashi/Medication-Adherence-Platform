import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User, { ROLES } from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Pharmacist from '../models/Pharmacist.js';
import Medication from '../models/Medication.js';
import Prescription, { PRESCRIPTION_STATUS } from '../models/Prescription.js';
import { generateVerificationCode, generateQRCodeDataUrl } from './qrCodeGenerator.js';

/**
 * Seed the database with realistic sample data.
 *
 * Usage:
 *   npm run seed            # seeds only if the database is empty (safe)
 *   npm run seed -- --fresh # wipes seeded collections, then reseeds
 *
 * Default password for every seeded account is "Password@123".
 */

const DEFAULT_PASSWORD = 'Password@123';
const ADMIN_EMAIL = 'maxamedcalixashi02@gmail.com';
const ADMIN_PASSWORD = 'just2026';

const log = (msg) => {
  // eslint-disable-next-line no-console
  console.log(`[seed] ${msg}`);
};

/**
 * Find a user by email or create it with the given fields.
 * Returns the user document.
 */
const upsertUser = async (data) => {
  const existing = await User.findOne({ email: data.email });
  if (existing) return existing;
  return User.create({ password: DEFAULT_PASSWORD, ...data });
};

const seedAdmin = async () => {
  const adminData = {
    firstName: 'Maxamed',
    lastName: 'Cali',
    email: ADMIN_EMAIL,
    phoneNumber: '+252610000000',
    role: ROLES.ADMIN,
    isActive: true,
  };

  let admin = await User.findOne({ role: ROLES.ADMIN });
  if (!admin) {
    admin = await User.findOne({ email: ADMIN_EMAIL });
  }

  if (admin) {
    Object.assign(admin, adminData);
    admin.password = ADMIN_PASSWORD;
    await admin.save();
  } else {
    await User.create({ ...adminData, password: ADMIN_PASSWORD });
  }

  log(`Admin ready -> ${ADMIN_EMAIL}`);
};

const seedDoctors = async () => {
  const doctorsSeed = [
    {
      firstName: 'Hodan',
      lastName: 'Abdi',
      email: 'dr.hodan@medadherence.so',
      phoneNumber: '+252611111111',
      specialization: 'Cardiology',
      licenseNumber: 'DOC-1001',
      hospital: 'Banadir Hospital',
      yearsOfExperience: 8,
    },
    {
      firstName: 'Yusuf',
      lastName: 'Ali',
      email: 'dr.yusuf@medadherence.so',
      phoneNumber: '+252611222222',
      specialization: 'Endocrinology',
      licenseNumber: 'DOC-1002',
      hospital: 'Medina Hospital',
      yearsOfExperience: 12,
    },
  ];

  const created = [];
  for (const d of doctorsSeed) {
    const user = await upsertUser({
      firstName: d.firstName,
      lastName: d.lastName,
      email: d.email,
      phoneNumber: d.phoneNumber,
      role: ROLES.DOCTOR,
    });
    let doctor = await Doctor.findOne({ user: user._id });
    if (!doctor) {
      doctor = await Doctor.create({
        user: user._id,
        specialization: d.specialization,
        licenseNumber: d.licenseNumber,
        hospital: d.hospital,
        yearsOfExperience: d.yearsOfExperience,
        isVerified: true,
      });
    }
    created.push(doctor);
  }
  log(`Doctors ready -> ${created.length}`);
  return created;
};

const seedPharmacists = async () => {
  const pharmacistsSeed = [
    {
      firstName: 'Fartun',
      lastName: 'Omar',
      email: 'pharm.fartun@medadherence.so',
      phoneNumber: '+252612111111',
      pharmacyName: 'Shifa Pharmacy',
      licenseNumber: 'PH-2001',
      address: { city: 'Mogadishu', district: 'Hodan', details: 'Maka Al-Mukarama Rd' },
    },
    {
      firstName: 'Abdullahi',
      lastName: 'Hassan',
      email: 'pharm.abdullahi@medadherence.so',
      phoneNumber: '+252612222222',
      pharmacyName: 'Daryeel Pharmacy',
      licenseNumber: 'PH-2002',
      address: { city: 'Mogadishu', district: 'Wadajir', details: 'Airport Rd' },
    },
  ];

  const created = [];
  for (const p of pharmacistsSeed) {
    const user = await upsertUser({
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      phoneNumber: p.phoneNumber,
      role: ROLES.PHARMACIST,
    });
    let pharmacist = await Pharmacist.findOne({ user: user._id });
    if (!pharmacist) {
      pharmacist = await Pharmacist.create({
        user: user._id,
        pharmacyName: p.pharmacyName,
        licenseNumber: p.licenseNumber,
        address: p.address,
        isVerified: true,
      });
    }
    created.push(pharmacist);
  }
  log(`Pharmacists ready -> ${created.length}`);
  return created;
};

const seedPatients = async (doctors) => {
  const patientsSeed = [
    {
      firstName: 'Amina',
      lastName: 'Mohamed',
      email: 'amina@example.so',
      phoneNumber: '+252613111111',
      gender: 'female',
      bloodGroup: 'O+',
      chronicConditions: ['Hypertension'],
      allergies: ['Penicillin'],
    },
    {
      firstName: 'Khalid',
      lastName: 'Warsame',
      email: 'khalid@example.so',
      phoneNumber: '+252613222222',
      gender: 'male',
      bloodGroup: 'A+',
      chronicConditions: ['Type 2 Diabetes'],
      allergies: [],
    },
    {
      firstName: 'Sahra',
      lastName: 'Ibrahim',
      email: 'sahra@example.so',
      phoneNumber: '+252613333333',
      gender: 'female',
      bloodGroup: 'B+',
      chronicConditions: ['Asthma'],
      allergies: ['Aspirin'],
    },
  ];

  const created = [];
  for (let i = 0; i < patientsSeed.length; i += 1) {
    const p = patientsSeed[i];
    const user = await upsertUser({
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      phoneNumber: p.phoneNumber,
      role: ROLES.PATIENT,
    });
    let patient = await Patient.findOne({ user: user._id });
    if (!patient) {
      patient = await Patient.create({
        user: user._id,
        gender: p.gender,
        bloodGroup: p.bloodGroup,
        chronicConditions: p.chronicConditions,
        allergies: p.allergies,
        assignedDoctor: doctors[i % doctors.length]._id,
        address: { city: 'Mogadishu', district: 'Hodan' },
      });
    }
    created.push(patient);
  }
  log(`Patients ready -> ${created.length}`);
  return created;
};

const seedMedications = async (pharmacists) => {
  const catalog = [
    { name: 'Amlodipine', genericName: 'Amlodipine besylate', category: 'Cardiovascular', dosageForm: 'tablet', strength: '5mg', price: 3.5, stockQuantity: 200 },
    { name: 'Metformin', genericName: 'Metformin HCl', category: 'Antidiabetic', dosageForm: 'tablet', strength: '500mg', price: 2.0, stockQuantity: 350 },
    { name: 'Lisinopril', genericName: 'Lisinopril', category: 'Cardiovascular', dosageForm: 'tablet', strength: '10mg', price: 4.25, stockQuantity: 120 },
    { name: 'Salbutamol Inhaler', genericName: 'Salbutamol', category: 'Respiratory', dosageForm: 'inhaler', strength: '100mcg', price: 7.8, stockQuantity: 60 },
    { name: 'Atorvastatin', genericName: 'Atorvastatin calcium', category: 'Cardiovascular', dosageForm: 'tablet', strength: '20mg', price: 5.5, stockQuantity: 90 },
    { name: 'Insulin Glargine', genericName: 'Insulin glargine', category: 'Antidiabetic', dosageForm: 'injection', strength: '100IU/ml', price: 18.0, stockQuantity: 8, reorderLevel: 10 },
    { name: 'Paracetamol', genericName: 'Acetaminophen', category: 'Analgesic', dosageForm: 'tablet', strength: '500mg', price: 1.2, stockQuantity: 500 },
    { name: 'Amoxicillin', genericName: 'Amoxicillin', category: 'Antibiotic', dosageForm: 'capsule', strength: '250mg', price: 3.0, stockQuantity: 180 },
  ];

  const created = [];
  for (let i = 0; i < catalog.length; i += 1) {
    const med = catalog[i];
    const pharmacist = pharmacists[i % pharmacists.length];
    const exists = await Medication.findOne({ name: med.name, pharmacist: pharmacist._id });
    if (!exists) {
      const doc = await Medication.create({
        ...med,
        pharmacist: pharmacist._id,
        requiresPrescription: med.category !== 'Analgesic',
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      });
      created.push(doc);
    } else {
      created.push(exists);
    }
  }
  log(`Medications ready -> ${created.length}`);
  return created;
};

const seedPrescriptions = async (patients, doctors, medications) => {
  const existingCount = await Prescription.countDocuments();
  if (existingCount > 0) {
    log(`Prescriptions already present -> ${existingCount} (skipping)`);
    return;
  }

  const findMed = (name) => medications.find((m) => m.name === name);

  const plans = [
    {
      patient: patients[0],
      doctor: doctors[0],
      diagnosis: 'Stage 1 Hypertension',
      items: [
        { med: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take in the morning' },
        { med: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', duration: '30 days', instructions: 'Take with water' },
      ],
      refillsAllowed: 3,
    },
    {
      patient: patients[1],
      doctor: doctors[1],
      diagnosis: 'Type 2 Diabetes Mellitus',
      items: [
        { med: 'Metformin', dosage: '500mg', frequency: 'Twice daily', duration: '30 days', instructions: 'Take with meals' },
        { med: 'Insulin Glargine', dosage: '10IU', frequency: 'Once at night', duration: '30 days', instructions: 'Subcutaneous injection' },
      ],
      refillsAllowed: 5,
    },
    {
      patient: patients[2],
      doctor: doctors[0],
      diagnosis: 'Mild persistent asthma',
      items: [
        { med: 'Salbutamol Inhaler', dosage: '2 puffs', frequency: 'As needed', duration: '30 days', instructions: 'Use during attacks' },
      ],
      refillsAllowed: 2,
    },
  ];

  let count = 0;
  for (const plan of plans) {
    const verificationCode = generateVerificationCode();
    const qrCode = await generateQRCodeDataUrl({ code: verificationCode, type: 'prescription' });
    await Prescription.create({
      patient: plan.patient._id,
      doctor: plan.doctor._id,
      diagnosis: plan.diagnosis,
      items: plan.items.map((it) => {
        const medication = findMed(it.med);
        return {
          medication: medication?._id,
          medicationName: it.med,
          dosage: it.dosage,
          frequency: it.frequency,
          duration: it.duration,
          instructions: it.instructions,
          quantity: 1,
        };
      }),
      status: PRESCRIPTION_STATUS.ACTIVE,
      verificationCode,
      qrCode,
      validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      refillsAllowed: plan.refillsAllowed,
    });
    count += 1;
  }
  log(`Prescriptions ready -> ${count}`);
};

const wipe = async () => {
  log('Wiping seeded collections (--fresh)...');
  await Promise.all([
    Prescription.deleteMany({}),
    Medication.deleteMany({}),
    Patient.deleteMany({}),
    Doctor.deleteMany({}),
    Pharmacist.deleteMany({}),
    User.deleteMany({ role: { $ne: ROLES.ADMIN } }),
  ]);
};

const run = async () => {
  try {
    await connectDB();

    const fresh = process.argv.includes('--fresh');
    if (fresh) await wipe();

    const userCount = await User.countDocuments();
    if (userCount > 1 && !fresh) {
      log('Database already has data. Use "npm run seed -- --fresh" to reseed.');
      log('Seeding admin only to ensure it exists...');
      await seedAdmin();
    } else {
      await seedAdmin();
      const doctors = await seedDoctors();
      const pharmacists = await seedPharmacists();
      const patients = await seedPatients(doctors);
      const medications = await seedMedications(pharmacists);
      await seedPrescriptions(patients, doctors, medications);
    }

    log('-----------------------------------------');
    log('Seeding complete. Default password: Password@123');
    log(`Admin:      ${ADMIN_EMAIL}`);
    log('Doctor:     dr.hodan@medadherence.so');
    log('Pharmacist: pharm.fartun@medadherence.so');
    log('Patient:    amina@example.so');
    log('-----------------------------------------');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`[seed] Failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
};

run();
