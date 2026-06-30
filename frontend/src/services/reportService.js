import api from '@/lib/axios';

const reportService = {
  export: async (type, format = 'pdf', params = {}) => {
    const res = await api.get(`/reports/${type}`, {
      params: { format, ...params },
      responseType: 'blob',
    });
    const ext = format === 'pdf' ? 'pdf' : 'csv';
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${type}-report.${ext}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default reportService;
