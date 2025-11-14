import axios, { AxiosInstance, AxiosError } from 'axios';

// API base URL - defaults to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// Create axios instance with default config
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add JWT token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API client methods
export const api = {
  // Health check
  healthCheck: () => axios.get(`${API_BASE_URL.replace('/api/v1', '')}/healthz`),

  // Auth endpoints
  auth: {
    signup: (email: string, password: string) =>
      apiClient.post('/auth/signup', { email, password }),
    login: (email: string, password: string) =>
      apiClient.post('/auth/login', { email, password }),
    logout: () => apiClient.post('/auth/logout'),
    me: () => apiClient.get('/auth/me'),
  },

  // Vehicle endpoints
  vehicles: {
    list: (params?: { status?: string; make?: string; search?: string }) =>
      apiClient.get('/vehicles', { params }),
    get: (id: string) => apiClient.get(`/vehicles/${id}`),
    create: (data: any) => apiClient.post('/vehicles', data),
    update: (id: string, data: any) => apiClient.put(`/vehicles/${id}`, data),
    delete: (id: string) => apiClient.delete(`/vehicles/${id}`),
    archive: (id: string) => apiClient.patch(`/vehicles/${id}/archive`),
    restore: (id: string) => apiClient.patch(`/vehicles/${id}/restore`),
    bulkMileage: (updates: Array<{ vehicleId: string; newMileage: number }>) =>
      apiClient.patch('/vehicles/bulk-mileage', { updates }),
  },

  // Maintenance endpoints
  maintenance: {
    list: (params?: {
      vehicleId?: string;
      serviceType?: string;
      startDate?: string;
      endDate?: string;
    }) => apiClient.get('/maintenance', { params }),
    get: (id: string) => apiClient.get(`/maintenance/${id}`),
    create: (data: any) => apiClient.post('/maintenance', data),
    update: (id: string, data: any) => apiClient.put(`/maintenance/${id}`, data),
    delete: (id: string) => apiClient.delete(`/maintenance/${id}`),
  },

  // Alerts endpoints
  alerts: {
    list: (params?: { vehicleId?: string; status?: string }) =>
      apiClient.get('/alerts', { params }),
    getByVehicle: (vehicleId: string) => apiClient.get(`/alerts/${vehicleId}`),
  },

  // Earnings endpoints
  earnings: {
    list: (params?: {
      vehicleId?: string;
      startDate?: string;
      endDate?: string;
      period?: string;
    }) => apiClient.get('/earnings', { params }),
    get: (id: string) => apiClient.get(`/earnings/${id}`),
    create: (data: any) => apiClient.post('/earnings', data),
  },

  // ROI endpoints
  roi: {
    getByVehicle: (vehicleId: string) => apiClient.get(`/roi/${vehicleId}`),
    getAll: () => apiClient.get('/roi'),
  },

  // Reports endpoints
  reports: {
    fleetSummary: () => apiClient.get('/reports/fleet-summary'),
    monthly: () => apiClient.get('/reports/monthly'),
    yearly: () => apiClient.get('/reports/yearly'),
    performance: () => apiClient.get('/reports/performance'),
  },
};

export default apiClient;