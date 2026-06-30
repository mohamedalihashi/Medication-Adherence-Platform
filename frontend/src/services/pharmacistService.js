import api from '@/lib/axios';

export const pharmacistService = {
  list: (params) => api.get('/pharmacists', { params }).then((r) => r.data),
  getById: (id) => api.get(`/pharmacists/${id}`).then((r) => r.data),
  getMyProfile: () => api.get('/pharmacists/me/profile').then((r) => r.data),
  updateMyProfile: (payload) => api.put('/pharmacists/me/profile', payload).then((r) => r.data),
};

export default pharmacistService;
