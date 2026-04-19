import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001/api'
});

/* ---------------- AUTH ---------------- */
export const authAPI = {
  staffLogin: (data) => api.post('/staff/login', data)
};

/* ---------------- MENU ---------------- */
export const menuAPI = {
  getAll: () => api.get('/menu')
};

/* ---------------- TABLES ---------------- */
export const tableAPI = {
  getAll: () => api.get('/tables')
};

/* ---------------- ORDERS ---------------- */
export const orderAPI = {
  getAll: () => api.get('/orders'),
  create: (data) => api.post('/orders', data)
};
export const staffAPI = {
  addStaff: (data) => api.post('/staff/add', data)
};