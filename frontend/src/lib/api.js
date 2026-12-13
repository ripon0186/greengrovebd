const API_BASE = import.meta.env.VITE_API_BASE || '/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getProduct: (slug) => request(`/products/${encodeURIComponent(slug)}`),
  submitReview: (slug, payload) =>
    request(`/products/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getFeaturedReviews: () => request('/reviews/featured'),
  createOrder: (payload) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getOrderByCode: (code) => request(`/orders/${encodeURIComponent(code)}`),
  subscribeNewsletter: (payload) =>
    request('/newsletter', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin endpoints
  adminLogin: (email, password) =>
    request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  adminDashboard: (token) =>
    request('/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminProducts: (token) =>
    request('/admin/products', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminCreateProduct: (token, payload) =>
    request('/admin/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (token, id, payload) =>
    request(`/admin/products/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (token, id) =>
    request(`/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminCategories: (token) =>
    request('/admin/categories', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminCreateCategory: (token, payload) =>
    request('/admin/categories', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminUpdateCategory: (token, id, payload) =>
    request(`/admin/categories/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminDeleteCategory: (token, id) =>
    request(`/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      body: undefined,
    }),
  adminOrders: (token) =>
    request('/admin/orders', {
      headers: { Authorization: `Bearer ${token}` },
    }),
  adminUpdateOrder: (token, id, payload) =>
    request(`/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }),
  adminCustomers: (token) =>
    request('/admin/customers', {
      headers: { Authorization: `Bearer ${token}` },
    }),
};
