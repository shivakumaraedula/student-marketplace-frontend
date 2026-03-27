import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getUserById: (id) => api.get(`/auth/user/${id}`),
}

// ── Items ─────────────────────────────────────────
export const itemsAPI = {
  getAll:     (params) => api.get('/items', { params }),
  getFeatured:()       => api.get('/items/featured'),
  getById:    (id)     => api.get(`/items/${id}`),
  create:     (data)   => api.post('/items', data),
  update:     (id, data) => api.put(`/items/${id}`, data),
  delete:     (id)     => api.delete(`/items/${id}`),
  getUserItems:(userId, params) => api.get(`/items/user/${userId}`, { params }),
  buy:        (itemId) => api.post(`/buy/${itemId}`),
  rent:       (itemId, days) => api.post(`/rent/${itemId}`, null, { params: { days } }),
}

// ── Messages ──────────────────────────────────────
export const messagesAPI = {
  getConversations: ()        => api.get('/messages'),
  send:           (data)    => api.post('/messages', data),
  getConversation:(otherId) => api.get(`/messages/conversation/${otherId}`),
  markRead:       (otherId) => api.put(`/messages/read/${otherId}`),
  getUnreadCount: ()        => api.get('/messages/unread/count'),
}

// ── Wishlist ──────────────────────────────────────
export const wishlistAPI = {
  getAll:  ()       => api.get('/wishlist'),
  add:     (itemId) => api.post(`/wishlist/${itemId}`),
  remove:  (itemId) => api.delete(`/wishlist/${itemId}`),
}

// ── Admin ─────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllItems: (params) => api.get('/admin/items', { params }),
}

// ── Reviews ───────────────────────────────────────
export const reviewsAPI = {
  getBySeller: (sellerId, params) => api.get(`/reviews/seller/${sellerId}`, { params }),
  create:      (data)             => api.post('/reviews', data),
}

export default api
