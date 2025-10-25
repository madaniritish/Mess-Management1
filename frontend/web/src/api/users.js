import api from './config'

export const usersAPI = {
  getUsers: async (filters = {}) => {
    const params = new URLSearchParams(filters)
    const response = await api.get(`/users?${params}`)
    return response.data
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  }
}

