import axios from 'axios';

// Local dev: backend on :5000. Production (Render): the backend serves the frontend,
// so the API lives on the same site at /api. VITE_API_URL overrides both if set.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
});

// Attach the login token to every request automatically
// AuthContext stores the whole login response under 'fc_user', token included
const getToken = () => {
  try { return JSON.parse(localStorage.getItem('fc_user'))?.token || null; }
  catch { return null; }
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Expired or invalid token: clear it and send the user to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const onLogin = window.location.pathname.startsWith('/login');
    if (err.response?.status === 401 && !onLogin) {
      localStorage.removeItem('fc_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Your existing exports (kept so current pages keep working) ───────────────
export const applicationAPI = {
  getAll:       () => api.get('/applications'),
  getById:      (id) => api.get(`/applications/${id}`),
  create:       (data) => api.post('/applications', data),
  updateStatus: (id, status) => api.patch(`/applications/${id}/status`, { status }),
};

export const customerAPI = {
  getPrivate:        () => api.get('/customers/private'),
  createPrivate:     (data) => api.post('/customers/private', data),
  getDealershipCustomers:    (dealershipId) =>
    api.get('/customers/dealership', { params: dealershipId ? { dealership_id: dealershipId } : {} }),
  createDealershipCustomer:  (data) => api.post('/customers/dealership', data),
};

// ── New ──────────────────────────────────────────────────────────────────────
export const dealershipAPI = {
  getAll:  (params) => api.get('/dealerships', { params }),
  getById: (id) => api.get(`/dealerships/${id}`),
  create:  (data) => api.post('/dealerships', data),
  update:  (id, data) => api.put(`/dealerships/${id}`, data),
};

export const vehicleAPI = {
  getAll:  (params) => api.get('/vehicles', { params }),
  create:  (data) => api.post('/vehicles', data),
};

export const invoiceAPI = {
  getAll:   (params) => api.get('/invoices', { params }),
  create:   (data) => api.post('/invoices', data),
  markPaid: (id) => api.patch(`/invoices/${id}/mark-paid`),
};

export const documentAPI = {
  list:   (applicationId) => api.get(`/documents/${applicationId}`),
  upload: (applicationId, { files, doc_type, source = 'digital_upload' }) => {
    const fd = new FormData();
    [...files].forEach((f) => fd.append('files', f));
    fd.append('doc_type', doc_type);
    fd.append('source', source);
    return api.post(`/documents/${applicationId}`, fd);
  },
  remove: (applicationId, docId) => api.delete(`/documents/${applicationId}/${docId}`),

  // A plain <a href> can't send the login token, so fetch the file with it,
  // then show it in a new tab.
  open: async (docId) => {
    const w = window.open('', '_blank'); // open first so popup blockers allow it
    try {
      const res = await api.get(`/documents/download/${docId}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      if (w) w.location.href = url; else window.location.assign(url);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      if (w) w.close();
      throw err;
    }
  },
};

export const staffAPI = {
  getAll:        () => api.get('/staff'),
  create:        (data) => api.post('/staff', data),
  update:        (id, data) => api.patch(`/staff/${id}`, data),
  resetPassword: (id, password) => api.patch(`/staff/${id}/password`, { password }),
};

export default api;