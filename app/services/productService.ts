import { apiCall } from './api';

export const productService = {
  getAllProducts: async () => {
    return await apiCall('/products');
  },
  
  getProductById: async (id: string) => {
    return await apiCall(`/products/${id}`);
  },

  getShopProducts: async (shopId: string) => {
    return await apiCall(`/products/shop/${shopId}`);
  },

  createProduct: async (productData: any, token: string | null) => {
    return await apiCall('/products/create', {
      method: 'POST',
      headers: {
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(productData),
    });
  }
};
