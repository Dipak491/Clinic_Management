import api from './api';

export const patientService = {
  getAll: (params = {}) => api.get('/patients', { params: { size: -1, ...params } }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post('/patients', data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
  search: (q) => api.get('/patients/search', { params: { q } }),
  getHistory: (id) => api.get(`/patients/${id}/history`),
};
