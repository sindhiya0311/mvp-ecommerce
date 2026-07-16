import axiosClient from './axiosClient';

export const orderApi = {
  placeOrder: (data) => axiosClient.post('/orders', data),
  getMyOrders: (params) => axiosClient.get('/orders/mine', { params }),
  getOrderById: (id) => axiosClient.get(`/orders/${id}`),
  cancelOrder: (id, reason) => axiosClient.put(`/orders/${id}/cancel`, { reason }),
  getSellerOrders: (params) => axiosClient.get('/orders/seller/mine', { params }),
  updateItemStatus: (id, productId, itemStatus) =>
    axiosClient.put(`/orders/${id}/item-status`, { productId, itemStatus }),
  getAllOrders: (params) => axiosClient.get('/orders/admin/all', { params }),
};
