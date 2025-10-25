import api from './config';

export const feedbackAPI = {
  getFeedback: async (params = {}) => {
    const response = await api.get('/feedback', { params });
    return response.data;
  },

  getMyFeedback: async () => {
    const response = await api.get('/feedback/my-feedback');
    return response.data;
  },

  submitFeedback: async (feedbackData) => {
    const response = await api.post('/feedback', feedbackData);
    return response.data;
  },

  respondToFeedback: async (id, responseData) => {
    const response = await api.put(`/feedback/${id}/respond`, responseData);
    return response.data;
  },

  getFeedbackStats: async (params = {}) => {
    const response = await api.get('/feedback/stats', { params });
    return response.data;
  },
};
