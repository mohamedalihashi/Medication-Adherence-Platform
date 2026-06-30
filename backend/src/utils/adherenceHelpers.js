import Patient from '../models/Patient.js';
import DoseLog, { DOSE_STATUS } from '../models/DoseLog.js';
import Prescription from '../models/Prescription.js';

export const getAssignedPatientIds = async (doctorId) =>
  Patient.find({ assignedDoctor: doctorId }).distinct('_id');

export const computeAdherenceForPatients = async (patientIds) => {
  if (!patientIds.length) {
    return {
      adherenceRate: 100,
      missedDoses: 0,
      completedDoses: 0,
      lateDoses: 0,
      pendingDoses: 0,
      totalDoses: 0,
    };
  }

  const [missedDoses, completedDoses, pendingDoses, totalDoses, lateDoses] = await Promise.all([
    DoseLog.countDocuments({ patient: { $in: patientIds }, status: DOSE_STATUS.MISSED }),
    DoseLog.countDocuments({ patient: { $in: patientIds }, status: DOSE_STATUS.TAKEN }),
    DoseLog.countDocuments({ patient: { $in: patientIds }, status: DOSE_STATUS.PENDING }),
    DoseLog.countDocuments({ patient: { $in: patientIds } }),
    DoseLog.countDocuments({
      patient: { $in: patientIds },
      status: DOSE_STATUS.TAKEN,
      takenAt: { $exists: true },
      $expr: { $gt: ['$takenAt', '$scheduledAt'] },
    }),
  ]);

  const adherenceRate = totalDoses ? Math.round((completedDoses / totalDoses) * 100) : 100;

  return { adherenceRate, missedDoses, completedDoses, lateDoses, pendingDoses, totalDoses };
};

export const getHighRiskPatients = async (doctorId, threshold = 60) => {
  const patients = await Patient.find({
    assignedDoctor: doctorId,
    adherenceScore: { $lt: threshold },
  })
    .populate('user', 'firstName lastName email phoneNumber')
    .sort({ adherenceScore: 1 })
    .limit(20);

  return patients.map((p) => ({
    _id: p._id,
    user: p.user,
    adherenceScore: p.adherenceScore,
    chronicConditions: p.chronicConditions,
  }));
};

export const getPatientAdherenceDetail = async (patientId) => {
  const patient = await Patient.findById(patientId).populate('user', '-password');
  if (!patient) return null;

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const [missedDoses, completedDoses, recentDoses, weeklyAgg, activePrescriptions] = await Promise.all([
    DoseLog.countDocuments({ patient: patientId, status: DOSE_STATUS.MISSED }),
    DoseLog.countDocuments({ patient: patientId, status: DOSE_STATUS.TAKEN }),
    DoseLog.find({ patient: patientId }).sort({ scheduledAt: -1 }).limit(30),
    DoseLog.aggregate([
      { $match: { patient: patientId, scheduledAt: { $gte: weekStart } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$scheduledAt' } },
          taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Prescription.find({ patient: patientId, status: 'active' }).sort({ issuedDate: -1 }),
  ]);

  const weeklyAdherence = weeklyAgg.map((row) => ({
    name: row._id.slice(5),
    value: row.total ? Math.round((row.taken / row.total) * 100) : 0,
  }));

  return {
    patient,
    adherenceScore: patient.adherenceScore,
    missedDoses,
    completedDoses,
    recentDoses,
    weeklyAdherence,
    activePrescriptions,
    medicationSchedule: recentDoses.filter((d) => d.status === DOSE_STATUS.PENDING).slice(0, 10),
  };
};

export default computeAdherenceForPatients;
