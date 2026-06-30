import api from '@/lib/axios';

export const paymentService = {
  list: (params) => api.get('/payments', { params }).then((r) => r.data),
  getById: (id) => api.get(`/payments/${id}`).then((r) => r.data),
  initiate: (payload) => api.post('/payments', payload).then((r) => r.data),
  confirm: (id) => api.patch(`/payments/${id}/confirm`).then((r) => r.data),
};

export default paymentService;
