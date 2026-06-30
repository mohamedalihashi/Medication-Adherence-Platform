import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Pharmacist from '../models/Pharmacist.js';
import { ROLES } from '../models/User.js';

const pharmacistAddress = (address) => {
  if (!address) return undefined;
  if (typeof address === 'string') return { details: address };
  return address;
};

export const findRoleProfile = async (user) => {
  switch (user.role) {
    case ROLES.PATIENT:
      return Patient.findOne({ user: user._id });
    case ROLES.DOCTOR:
      return Doctor.findOne({ user: user._id });
    case ROLES.PHARMACIST:
      return Pharmacist.findOne({ user: user._id });
    default:
      return null;
  }
};

/**
 * Create the role-specific profile document linked to a user.
 */
export const createRoleProfile = async (user, payload) => {
  switch (user.role) {
    case ROLES.PATIENT:
      return Patient.create({
        user: user._id,
        dateOfBirth: payload.dateOfBirth,
        gender: payload.gender,
        bloodGroup: payload.bloodGroup,
        chronicConditions: payload.chronicConditions,
        assignedDoctor: payload.assignedDoctor || undefined,
      });
    case ROLES.DOCTOR:
      return Doctor.create({
        user: user._id,
        licenseNumber: payload.licenseNumber,
        specialization: payload.specialization,
        hospital: payload.hospital,
        isVerified: payload.isVerified ?? true,
      });
    case ROLES.PHARMACIST:
      return Pharmacist.create({
        user: user._id,
        pharmacyName: payload.pharmacyName,
        licenseNumber: payload.licenseNumber,
        address: pharmacistAddress(payload.address),
        isVerified: payload.isVerified ?? true,
      });
    default:
      return null;
  }
};

export const updateRoleProfile = async (user, payload) => {
  const profile = await findRoleProfile(user);
  if (!profile) return null;

  switch (user.role) {
    case ROLES.PATIENT:
      if (payload.dateOfBirth !== undefined) profile.dateOfBirth = payload.dateOfBirth || null;
      if (payload.gender !== undefined) profile.gender = payload.gender || undefined;
      if (payload.bloodGroup !== undefined) profile.bloodGroup = payload.bloodGroup;
      if (payload.assignedDoctor !== undefined) {
        profile.assignedDoctor = payload.assignedDoctor || null;
      }
      break;
    case ROLES.DOCTOR:
      if (payload.licenseNumber !== undefined) profile.licenseNumber = payload.licenseNumber;
      if (payload.specialization !== undefined) profile.specialization = payload.specialization;
      if (payload.hospital !== undefined) profile.hospital = payload.hospital;
      if (payload.isVerified !== undefined) profile.isVerified = payload.isVerified;
      break;
    case ROLES.PHARMACIST:
      if (payload.pharmacyName !== undefined) profile.pharmacyName = payload.pharmacyName;
      if (payload.licenseNumber !== undefined) profile.licenseNumber = payload.licenseNumber;
      if (payload.address !== undefined) profile.address = pharmacistAddress(payload.address);
      if (payload.isVerified !== undefined) profile.isVerified = payload.isVerified;
      break;
    default:
      break;
  }

  await profile.save();
  return profile;
};

export const deleteRoleProfile = async (user) => {
  const profile = await findRoleProfile(user);
  if (profile) await profile.deleteOne();
  return profile;
};

export default createRoleProfile;
