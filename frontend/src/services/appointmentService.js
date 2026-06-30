import api from '@/lib/axios';

export const appointmentService = {
  list: (params) => api.get('/appointments', { params }).then((r) => r.data),
  getById: (id) => api.get(`/appointments/${id}`).then((r) => r.data),
  create: (payload) => api.post('/appointments', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/appointments/${id}`, payload).then((r) => r.data),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`).then((r) => r.data),
};

export default appointmentService;
