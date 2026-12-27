import { demo, demoAdapter } from './demo';
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api/v1',
  ...(demo ? { adapter: demoAdapter } : {}),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    // Get token from localStorage (set by user in settings)
    if (demo) return config;
    const token = localStorage.getItem('k8s_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login/settings
      localStorage.removeItem('k8s_token');
      window.location.href = '/settings';
    }
    return Promise.reject(error);
  },
);

export default apiClient;
