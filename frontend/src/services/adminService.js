import api from '@/lib/axios';

const adminService = {
  dashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  listUsers: (params) => api.get('/admin/users', { params }).then((r) => r.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),
  assignDoctor: (patientId, doctorId) =>
    api.patch(`/admin/patients/${patientId}/assign-doctor`, { doctorId: doctorId || null }).then((r) => r.data),
  setVerification: (role, profileId, isVerified) =>
    api.patch(`/admin/verify/${role}/${profileId}`, { isVerified }).then((r) => r.data),
  toggleUserStatus: (id) => api.patch(`/admin/users/${id}/status`).then((r) => r.data),
  verifyProfessional: (role, id) => api.patch(`/admin/verify/${role}/${id}`).then((r) => r.data),
  pharmacyRevenue: () => api.get('/admin/pharmacy-revenue').then((r) => r.data),
};

export default adminService;
