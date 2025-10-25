import api from './config';

export const attendanceAPI = {
  getMyRecords: async () => {
    const response = await api.get('/attendance/my-records');
    return response.data;
  },

  markExit: async (location) => {
    const response = await api.post('/attendance/exit', location);
    return response.data;
  },
};

