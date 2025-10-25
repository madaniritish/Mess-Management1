import api from './config';

export const menuAPI = {
  getMenus: async (params = {}) => {
    const response = await api.get('/menu', { params });
    return response.data;
  },

  createMenu: async (menuData) => {
    const response = await api.post('/menu', menuData);
    return response.data;
  },

  updateMenu: async (id, menuData) => {
    const response = await api.put(`/menu/${id}`, menuData);
    return response.data;
  },

  deleteMenu: async (id) => {
    const response = await api.delete(`/menu/${id}`);
    return response.data;
  },
};
