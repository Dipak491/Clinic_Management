import api from './api';

export const appointmentService = {
  getAll: (filters = {}) => api.get('/appointments', { params: filters }),
  getToday: () => api.get('/appointments/today'),
  getById: (id) => api.get(`/appointments/${id}`),
  book: (data) => api.post('/appointments', data),
  updateStatus: (id, status) => api.put(`/appointments/${id}/status`, null, { params: { status } }),
  cancel: (id) => api.delete(`/appointments/${id}`),
  getSlots: (doctorId, date) =>
    api.get('/appointments/slots', { params: { doctorId, date } }),
};
