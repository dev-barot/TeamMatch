import { apiRequest } from './client.js';

export const authApi = {
  async signup(data) {
    const res = await apiRequest('/auth/signup', {
      method: 'POST',
      body: data,
    });
    return res;
  },

  async login(email, password) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    if (res.accessToken) {
      localStorage.setItem('tm_access_token', res.accessToken);
      localStorage.setItem('tm_refresh_token', res.refreshToken);
      localStorage.setItem('tm_current_user', JSON.stringify(res.student));
    }
    return res;
  },

  async verifyEmail(token, email) {
    const res = await apiRequest('/auth/verify-email', {
      method: 'POST',
      body: { token, email },
    });
    if (res.accessToken) {
      localStorage.setItem('tm_access_token', res.accessToken);
      if (res.refreshToken) localStorage.setItem('tm_refresh_token', res.refreshToken);
      if (res.student) localStorage.setItem('tm_current_user', JSON.stringify(res.student));
    }
    return res;
  },

  async resendVerificationCode(email) {
    return apiRequest('/auth/resend-code', {
      method: 'POST',
      body: { email },
    });
  },

  logout() {
    localStorage.removeItem('tm_access_token');
    localStorage.removeItem('tm_refresh_token');
    localStorage.removeItem('tm_current_user');
  },

  getAccessToken() {
    return localStorage.getItem('tm_access_token');
  },

  getCurrentUser() {
    const raw = localStorage.getItem('tm_current_user');
    return raw ? JSON.parse(raw) : null;
  },
};
