import api from '@/lib/axios';

export const prescriptionService = {
  list: (params) => api.get('/prescriptions', { params }).then((r) => r.data),
  getById: (id) => api.get(`/prescriptions/${id}`).then((r) => r.data),
  create: (payload) => api.post('/prescriptions', payload).then((r) => r.data),
  verify: (code) => api.get(`/prescriptions/verify/${code}`).then((r) => r.data),
  cancel: (id) => api.patch(`/prescriptions/${id}/cancel`).then((r) => r.data),
  // Fetches the PDF as an authenticated blob and triggers a browser download.
  downloadPdf: async (id, filename = 'prescription.pdf') => {
    const res = await api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default prescriptionService;
