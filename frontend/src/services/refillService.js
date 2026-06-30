import api from '@/lib/axios';

export const refillService = {
  list: (params) => api.get('/refills', { params }).then((r) => r.data),
  getById: (id) => api.get(`/refills/${id}`).then((r) => r.data),
  create: (payload) => api.post('/refills', payload).then((r) => r.data),
  updateStatus: (id, payload) => api.put(`/refills/${id}`, payload).then((r) => r.data),
  cancel: (id) => api.patch(`/refills/${id}/cancel`).then((r) => r.data),
};

export default refillService;
