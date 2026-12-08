import { apiRequest } from './client.js';

export const FEEDBACK_CATEGORIES = [
  'Matching Quality',
  'UI/UX',
  'Team Formation',
  'Bug Report',
  'General',
];

export const feedbackApi = {
  async getMyFeedback() {
    return apiRequest('/feedback/me');
  },

  async submitFeedback({ rating, category = 'General', comment }) {
    return apiRequest('/feedback', {
      method: 'POST',
      body: { rating, category, comment },
    });
  },
};
