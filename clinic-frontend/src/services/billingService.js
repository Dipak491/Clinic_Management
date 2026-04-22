import api from './api';

export const billingService = {
  generateBill: (data) => api.post('/billing', data),
  getById: (id) => api.get(`/billing/${id}`),
  getByAppointment: (appointmentId) => api.get(`/billing/appointment/${appointmentId}`),
  getByPatient: (patientId) => api.get(`/billing/patient/${patientId}`),
  markAsPaid: (id, mode) => api.put(`/billing/${id}/pay`, null, { params: { mode } }),
  getReport: (params = {}) => api.get('/billing/report', { params }),
  downloadPdf: async (id) => {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/billing/${id}/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to download PDF');
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bill-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },
};
