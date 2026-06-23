import axios from 'axios'

const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000"

const api = axios.create({
  baseURL: BASE_URL,

  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('el_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401s globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('el_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Typed API calls ─────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/api/auth/login', new URLSearchParams({ username: email, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  register: (data: any) => api.post('/api/auth/register', data),
  me: () => api.get('/api/auth/me'),
}

export const leadsApi = {
  list: (params?: any) => api.get('/api/leads/', { params }),
  get: (id: number) => api.get(`/api/leads/${id}`),
  create: (data: any) => api.post('/api/leads/', data),
  update: (id: number, data: any) => api.patch(`/api/leads/${id}`, data),
  delete: (id: number) => api.delete(`/api/leads/${id}`),
  stats: () => api.get('/api/leads/stats/summary'),
}

export const propertiesApi = {
  list: (params?: any) => api.get('/api/properties/', { params }),
  get: (id: number) => api.get(`/api/properties/${id}`),
  create: (data: any) => api.post('/api/properties/', data),
  delete: (id: number) => api.delete(`/api/properties/${id}`),
}

export const analyticsApi = {
  dashboard: () => api.get('/api/analytics/dashboard'),
  conversion: () => api.get('/api/analytics/conversion'),
}

export const chatApi = {
  newSession: () => api.get('/api/chatbot/new-session'),
  send: (data: any) => api.post('/api/chatbot/message', data),
  stats: () => api.get('/api/chatbot/stats'),
}

export const valuationApi = {
  estimate: (data: any) => api.post('/api/valuation/estimate', data),
}

export const crmApi = {
  pipeline: () => api.get('/api/crm/pipeline'),
  createDeal: (data: any) => api.post('/api/crm/deals', data),
  updateStage: (id: number, stage: string) => api.patch(`/api/crm/deals/${id}/stage?stage=${stage}`),
}

export const socialApi = {
  posts: () => api.get('/api/social/posts'),
  updatePost: (id: number, status: string) => api.patch(`/api/social/posts/${id}?status=${status}`),
  stats: () => api.get('/api/social/stats'),
}

export const voiceApi = {
  calls: () => api.get('/api/voice/calls'),
  stats: () => api.get('/api/voice/stats'),
}

export const adsApi = {
  generate: (data: any) => api.post('/api/ads/generate', data),
  campaigns: () => api.get('/api/ads/campaigns'),
}

export const investorApi = {
  roi: (data: any) => api.post('/api/investor/roi', data),
  hotspots: () => api.get('/api/investor/hotspots'),
}
