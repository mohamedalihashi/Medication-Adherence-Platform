import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User, { ROLES } from '../src/models/User.js';
import Patient from '../src/models/Patient.js';
import Doctor from '../src/models/Doctor.js';

const PATIENT = {
  firstName: 'Maxamed',
  lastName: 'Xashi',
  email: 'maxamed.patient@gmail.com',
  phoneNumber: '+252614444444',
  password: 'just2026',
  gender: 'male',
  bloodGroup: 'O+',
  chronicConditions: [],
  allergies: [],
};

const run = async () => {
  await connectDB();

  let user = await User.findOne({ email: PATIENT.email });
  if (user) {
    user.firstName = PATIENT.firstName;
    user.lastName = PATIENT.lastName;
    user.phoneNumber = PATIENT.phoneNumber;
    user.role = ROLES.PATIENT;
    user.isActive = true;
    user.password = PATIENT.password;
    await user.save();
  } else {
    user = await User.create({
      firstName: PATIENT.firstName,
      lastName: PATIENT.lastName,
      email: PATIENT.email,
      phoneNumber: PATIENT.phoneNumber,
      password: PATIENT.password,
      role: ROLES.PATIENT,
    });
  }

  let profile = await Patient.findOne({ user: user._id });
  const doctor = await Doctor.findOne();
  if (!profile) {
    profile = await Patient.create({
      user: user._id,
      gender: PATIENT.gender,
      bloodGroup: PATIENT.bloodGroup,
      chronicConditions: PATIENT.chronicConditions,
      allergies: PATIENT.allergies,
      assignedDoctor: doctor?._id,
      address: { city: 'Mogadishu', district: 'Hodan' },
    });
  }

  // eslint-disable-next-line no-console
  console.log('[create-patient] Patient account ready');
  // eslint-disable-next-line no-console
  console.log(`  Email:    ${PATIENT.email}`);
  // eslint-disable-next-line no-console
  console.log(`  Password: ${PATIENT.password}`);
  // eslint-disable-next-line no-console
  console.log(`  Doctor:   ${doctor ? 'assigned' : 'none (add a doctor in admin panel)'}`);

  await mongoose.connection.close();
};

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(`[create-patient] Failed: ${error.message}`);
  process.exit(1);
});
