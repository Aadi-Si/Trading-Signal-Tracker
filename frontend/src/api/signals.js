import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

export const signalsApi = {
  create: (data) => api.post('/signals', data),
  getAll: () => api.get('/signals'),
  getById: (id) => api.get(`/signals/${id}`),
  getLiveStatus: (id) => api.get(`/signals/${id}/status`),
  delete: (id) => api.delete(`/signals/${id}`),
}

export default api
