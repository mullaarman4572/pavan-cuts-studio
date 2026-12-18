const TOKEN_KEY = 'pavan_admin_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request(url, options = {}) {
  const token = getStoredToken();
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getPortfolio: () => request('/api/portfolio'),
  getAlbums: () => request('/api/albums'),
  getAlbumBySlug: (slug) => request(`/api/albums/${encodeURIComponent(slug)}`),
  submitInquiry: (payload) =>
    request('/api/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  trackInquiry: (payload) =>
    request('/api/inquiries/track', { method: 'POST', body: JSON.stringify(payload) }),

  // Auth
  login: async (username, password) => {
    const data = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (data.token) setStoredToken(data.token);
    return data;
  },
  forgotPassword: (payload) =>
    request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: async () => {
    setStoredToken('');
    return request('/api/auth/logout', { method: 'POST' });
  },
  getMe: () => request('/api/auth/me'),

  // Admin
  getAdminStats: () => request('/api/admin/stats'),
  uploadMedia: (file, folder = 'thumbnails') => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);
    return request(`/api/admin/upload?folder=${encodeURIComponent(folder)}`, {
      method: 'POST',
      body: formData,
    });
  },
  getAdminAlbums: () => request('/api/admin/albums'),
  createAlbum: (payload) =>
    request('/api/admin/albums', { method: 'POST', body: JSON.stringify(payload) }),
  updateAlbum: (id, payload) =>
    request(`/api/admin/albums/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAlbum: (id) => request(`/api/admin/albums/${id}`, { method: 'DELETE' }),

  getAdminVideos: () => request('/api/admin/videos'),
  createVideo: (payload) =>
    request('/api/admin/videos', { method: 'POST', body: JSON.stringify(payload) }),
  updateVideo: (id, payload) =>
    request(`/api/admin/videos/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVideo: (id) => request(`/api/admin/videos/${id}`, { method: 'DELETE' }),

  createService: (payload) =>
    request('/api/admin/services', { method: 'POST', body: JSON.stringify(payload) }),
  updateService: (id, payload) =>
    request(`/api/admin/services/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteService: (id) => request(`/api/admin/services/${id}`, { method: 'DELETE' }),

  createTestimonial: (payload) =>
    request('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  updateTestimonial: (id, payload) =>
    request(`/api/admin/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTestimonial: (id) => request(`/api/admin/testimonials/${id}`, { method: 'DELETE' }),

  updateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  getSystemConfig: () => request('/api/admin/system-config'),
  updateSystemConfig: (payload) =>
    request('/api/admin/system-config', { method: 'PUT', body: JSON.stringify(payload) }),
  getMediaAssets: (folder = 'all') =>
    request(`/api/admin/media?folder=${encodeURIComponent(folder)}`),
  deleteMediaAsset: (id) => request(`/api/admin/media/${id}`, { method: 'DELETE' }),

  getInquiries: () => request('/api/admin/inquiries'),
  updateInquiryStatus: (id, status) =>
    request(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteInquiry: (id) => request(`/api/admin/inquiries/${id}`, { method: 'DELETE' }),

  updateCredentials: async (payload) => {
    const data = await request('/api/admin/credentials', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (data.token) setStoredToken(data.token);
    return data;
  },

  changePassword: (currentPassword, newPassword) =>
    request('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
