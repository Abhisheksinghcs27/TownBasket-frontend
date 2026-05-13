import { apiCall } from './api';

export const authService = {
  login: async (data: any) => {
    return await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  register: async (data: any) => {
    return await apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  logout: async (token: string) => {
    return await apiCall('/auth/logout', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }
};
