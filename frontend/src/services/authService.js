import axios from 'axios';
import { getToken } from '../utils/helpers';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
};

export const studentService = {
  getAll: async () => {
    const response = await api.get('/students');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },
  search: async (name) => {
    const response = await api.get(`/students/search?name=${name}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/students', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/students/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },
  assignRoom: async (studentId, roomId) => {
    const response = await api.post(`/students/${studentId}/assign-room/${roomId}`);
    return response.data;
  },
};

export const roomService = {
  getAll: async () => {
    const response = await api.get('/rooms');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/rooms/${id}`);
    return response.data;
  },
  getAvailable: async () => {
    const response = await api.get('/rooms/available');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/rooms', data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await api.put(`/rooms/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/rooms/${id}`);
    return response.data;
  },
};

export const paymentService = {
  getAll: async () => {
    const response = await api.get('/payments');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
  },
  getByStudent: async (studentId) => {
    const response = await api.get(`/payments/student/${studentId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/payments', data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.put(`/payments/${id}/status?status=${status}`);
    return response.data;
  },
};

export const complaintService = {
  getAll: async () => {
    const response = await api.get('/complaints');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data;
  },
  getByStudent: async (studentId) => {
    const response = await api.get(`/complaints/student/${studentId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/complaints', data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.put(`/complaints/${id}/status?status=${status}`);
    return response.data;
  },
  delete: async (id) => {
    const response = await api.delete(`/complaints/${id}`);
    return response.data;
  },
};

export const dashboardService = {
  getStats: async () => {
    const response = await api.get('/dashboard');
    return response.data;
  },
};

export default api;