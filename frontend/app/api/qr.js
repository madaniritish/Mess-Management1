import api from './config';

export const qrAPI = {
  generateQR: async (location) => {
    const response = await api.post('/qr/generate', location);
    return response.data;
  },
};

