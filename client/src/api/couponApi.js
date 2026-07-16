import axiosClient from './axiosClient';

export const couponApi = {
  getCoupons: () => axiosClient.get('/coupons'),
  createCoupon: (data) => axiosClient.post('/coupons', data),
  updateCoupon: (id, data) => axiosClient.put(`/coupons/${id}`, data),
  deleteCoupon: (id) => axiosClient.delete(`/coupons/${id}`),
};
