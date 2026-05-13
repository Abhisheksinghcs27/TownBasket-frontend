import { apiCall } from './api';

export const createOrder = async (orderData: any, token: string | null) => {
  const tokenValue = token;
  return apiCall('/orders/create', {
    method: 'POST',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify(orderData),
  });
};

export const getShopOrders = async (shopId: string, token: string | null) => {
  const tokenValue = token;
  return apiCall(`/orders/shop/${shopId}`, {
    method: 'GET',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
};

export const getUserOrders = async (token: string | null) => {
  const tokenValue = token;
  return apiCall('/orders/user', {
    method: 'GET',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
};

export const getSellerOrders = async (token: string | null) => {
  const tokenValue = token;
  return apiCall('/orders/seller', {
    method: 'GET',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
};

export const getSellerAnalytics = async (token: string | null) => {
  const tokenValue = token;
  return apiCall('/orders/seller/analytics', {
    method: 'GET',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
};

export const updateOrderStatus = async (orderId: string, status: string, token: string | null) => {
  const tokenValue = token;
  return apiCall(`/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify({ status }),
  });
};
