import api from '@/lib/axios';

export const patientService = {
  list: (params) => api.get('/patients', { params }).then((r) => r.data),
  getById: (id) => api.get(`/patients/${id}`).then((r) => r.data),
  getMyProfile: () => api.get('/patients/me/profile').then((r) => r.data),
  updateMyProfile: (payload) => api.put('/patients/me/profile', payload).then((r) => r.data),
  getMyDashboard: () => api.get('/patients/me/dashboard').then((r) => r.data),
};

export default patientService;
