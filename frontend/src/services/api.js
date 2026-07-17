import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      const savedUser = localStorage.getItem('user');
      const role = savedUser ? JSON.parse(savedUser).role : null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const loginPath = role === 'ADMIN' ? '/system/login' : '/login';
      if (window.location.pathname !== loginPath) {
        window.location.href = loginPath;
      }
    }
    const message = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject(new Error(message));
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  adminLogin: (data) => api.post('/system/auth', data),
  systemLogin: (data) => api.post('/system/auth', data), // Hidden admin portal
};

export const userService = {
  getProfile: () => api.get('/user/profile'),
  updateProfile: (data) => api.put('/user/update', data),
  updateSettings: (data) => api.put('/user/settings', data),
  getUsersList: () => api.get('/users'),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getAdminStats: () => api.get('/users/stats'),
  getUserStats: () => api.get('/user/stats'),
};

export const deviceService = {
  addDevice: (data) => api.post('/device/add', data),
  getDevices: () => api.get('/device'),
  getDeviceById: (id) => api.get(`/device/${id}`),
  updateDevice: (id, data) => api.put(`/device/update/${id}`, data),
  deleteDevice: (id) => api.delete(`/device/delete/${id}`),
  startMonitoring: (id) => api.post(`/device/${id}/start`),
  stopMonitoring: (id) => api.post(`/device/${id}/stop`),
  resetDevice: (id) => api.post(`/device/${id}/reset`),
};

export const energyService = {
  getLiveLogs: () => api.get('/energy/live'),
  getHistory: (deviceId, hours) => api.get(`/energy/history?hours=${hours}${deviceId ? `&deviceId=${deviceId}` : ''}`),
  getToday: () => api.get('/energy/today'),
  getMonth: () => api.get('/energy/month'),
};

export const alertService = {
  getAlerts: (status) => api.get(`/alerts${status ? `?status=${status}` : ''}`),
  resolveAlert: (id) => api.put(`/alerts/resolve/${id}`),
  sendNotification: (id) => api.post(`/alerts/notify/${id}`),
};

export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

export const reportService = {
  getDailyReports: () => api.get('/report/daily'),
  getWeeklyReports: () => api.get('/report/weekly'),
  getMonthlyReports: () => api.get('/report/monthly'),
};

export default api;
