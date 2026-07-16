import axiosClient from './axiosClient';

export const analyticsApi = {
  getSellerDashboard: () => axiosClient.get('/analytics/seller'),
  getAdminDashboard: () => axiosClient.get('/analytics/admin'),
};
