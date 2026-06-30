import api from '@/lib/axios';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (credentials) => api.post('/auth/login', credentials).then((r) => r.data),
  getProfile: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/me', payload).then((r) => r.data),
  updateProfileImage: (file) => {
    const form = new FormData();
    form.append('profileImage', file);
    return api.put('/auth/me', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
  },
  changePassword: (payload) => api.put('/auth/change-password', payload).then((r) => r.data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
};

export default authService;
