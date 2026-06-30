import api from '@/lib/axios';

export const doctorService = {
  list: (params) => api.get('/doctors', { params }).then((r) => r.data),
  getById: (id) => api.get(`/doctors/${id}`).then((r) => r.data),
  getMyProfile: () => api.get('/doctors/me/profile').then((r) => r.data),
  updateMyProfile: (payload) => api.put('/doctors/me/profile', payload).then((r) => r.data),
  getMyPatients: (params) => api.get('/doctors/me/patients', { params }).then((r) => r.data),
  getPatientDetail: (id) => api.get(`/doctors/me/patients/${id}/detail`).then((r) => r.data),
  getAdherence: () => api.get('/doctors/me/adherence').then((r) => r.data),
  getAlerts: () => api.get('/doctors/me/alerts').then((r) => r.data),
  getMedications: () => api.get('/doctors/me/medications').then((r) => r.data),
  createConsultation: (payload) => api.post('/doctors/me/consultations', payload).then((r) => r.data),
  reviewRefill: (id, payload) => api.patch(`/doctors/me/refills/${id}/review`, payload).then((r) => r.data),
};

export default doctorService;
