import { apiCall } from './api';

// For Cart you'll need token, but let's assume we get it from some auth manager or we just pass it to headers for now.
export const cartService = {
  getCart: async (token: string) => {
    return await apiCall('/cart', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  },
  
  addToCart: async (token: string, data: { productId: string; quantity: number; shopId: string }) => {
    return await apiCall('/cart/add', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
  },

  removeCartItem: async (token: string, itemId: string) => {
    return await apiCall(`/cart/${itemId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  },

  clearCart: async (token: string) => {
    return await apiCall('/cart/clear/all', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }
};
