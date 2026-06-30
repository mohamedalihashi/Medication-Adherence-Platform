import api from '@/lib/axios';

export const medicationService = {
  list: (params) => api.get('/medications', { params }).then((r) => r.data),
  getById: (id) => api.get(`/medications/${id}`).then((r) => r.data),
  create: (payload) => api.post('/medications', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/medications/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/medications/${id}`).then((r) => r.data),
};

export default medicationService;
