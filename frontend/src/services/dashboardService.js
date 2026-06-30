import api from '@/lib/axios';

export const dashboardService = {
  admin: () => api.get('/admin/dashboard').then((r) => r.data),
  doctor: () => api.get('/doctors/me/dashboard').then((r) => r.data),
  pharmacist: () => api.get('/pharmacists/me/dashboard').then((r) => r.data),
  patient: () => api.get('/patients/me/dashboard').then((r) => r.data),
};

export default dashboardService;
