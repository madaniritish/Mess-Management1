import api from './config'

export const attendanceAPI = {
  scanQR: async (scanData) => {
    const response = await api.post('/attendance/scan', scanData)
    return response.data
  },

  getStats: async () => {
    const response = await api.get('/attendance/stats')
    return response.data
  },

  getRecords: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    const response = await api.get(`/attendance/records?${params}`)
    return response.data
  },

  getMyRecords: async () => {
    const response = await api.get('/attendance/my-records')
    return response.data
  }
}

