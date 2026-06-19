/**
 * API Client - Handles all backend communication
 */
const API = {
  baseUrl: '/api',

  getToken() {
    return localStorage.getItem('token');
  },

  setToken(token) {
    localStorage.setItem('token', token);
  },

  removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  },

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = { ...options.headers };

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        this.removeToken();
        window.location.href = '/pages/login.html';
      }
      throw new Error(data.message || 'Request failed');
    }

    return data;
  },

  // Auth
  register(name, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getProfile() {
    return this.request('/auth/profile');
  },

  updateSettings(settings) {
    return this.request('/auth/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },

  getDashboard() {
    return this.request('/auth/dashboard');
  },

  getHistory(page = 1) {
    return this.request(`/auth/history?page=${page}`);
  },

  // AI
  getModels() {
    return this.request('/ai/models');
  },

  generateTitles(subject, model) {
    return this.request('/ai/titles', {
      method: 'POST',
      body: JSON.stringify({ subject, model }),
    });
  },

  generateScript(subject, duration, model) {
    return this.request('/ai/script', {
      method: 'POST',
      body: JSON.stringify({ subject, duration, model }),
    });
  },

  generateDescription(subject, model) {
    return this.request('/ai/description', {
      method: 'POST',
      body: JSON.stringify({ subject, model }),
    });
  },

  generateThumbnails(subject, model) {
    return this.request('/ai/thumbnails', {
      method: 'POST',
      body: JSON.stringify({ subject, model }),
    });
  },

  generateHooks(subject, model) {
    return this.request('/ai/hooks', {
      method: 'POST',
      body: JSON.stringify({ subject, model }),
    });
  },

  generateVideoPlan(subject, model) {
    return this.request('/ai/video-plan', {
      method: 'POST',
      body: JSON.stringify({ subject, model }),
    });
  },

  analyzeMarkdown(file, action, model) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('action', action);
    if (model) formData.append('model', model);

    return this.request('/ai/markdown/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  readMarkdown(file) {
    const formData = new FormData();
    formData.append('file', file);

    return this.request('/ai/markdown/read', {
      method: 'POST',
      body: formData,
    });
  },
};

window.API = API;
