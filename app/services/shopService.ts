import { apiCall } from './api';

export const shopService = {
  getAllShops: async () => {
    return await apiCall('/shops');
  },
  
  getShopById: async (id: string) => {
    return await apiCall(`/shops/${id}`);
  }
};
