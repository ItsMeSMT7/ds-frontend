// frontend/src/api/axios.js
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://ds-backend-9lmj.onrender.com';

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Don't redirect if already on auth pages
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getProfile: () => api.get('/auth/profile')
};

// Property API calls
export const propertyAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getFeatured: () => api.get('/properties/featured'),
  getById: (id) => api.get(`/properties/${id}`),
  create: (formData) => api.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  update: (id, formData) => api.put(`/properties/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  delete: (id) => api.delete(`/properties/${id}`),
  deleteMedia: (mediaId) => api.delete(`/properties/media/${mediaId}`),
  toggleBookmark: (propertyId) => api.post(`/properties/${propertyId}/bookmark`),
  getBookmarks: () => api.get('/properties/user/bookmarks')
};

// Chat API calls
export const chatAPI = {
  getAdminUser: () => api.get('/chat/admin-user'),
  getConversations: () => api.get('/chat/conversations'),
  getHistory: (userId) => api.get(`/chat/history/${userId}`),
  sendMessage: (data) => api.post('/chat/send', data)
};

// Admin API calls
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getProperties: (params) => api.get('/admin/properties', { params }),
  getUsers: () => api.get('/admin/users')
};

export default api;