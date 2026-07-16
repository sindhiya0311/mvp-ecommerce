import axiosClient from './axiosClient';

export const userApi = {
  updateProfile: (data) => axiosClient.put('/users/profile', data),
  updateAvatar: (formData) =>
    axiosClient.put('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  addAddress: (data) => axiosClient.post('/users/addresses', data),
  updateAddress: (id, data) => axiosClient.put(`/users/addresses/${id}`, data),
  deleteAddress: (id) => axiosClient.delete(`/users/addresses/${id}`),
  listUsers: (params) => axiosClient.get('/users', { params }),
  setUserActive: (id, isActive) => axiosClient.put(`/users/${id}/active`, { isActive }),
  deleteUser: (id) => axiosClient.delete(`/users/${id}`),
  setSellerApproval: (id, approvalStatus) =>
    axiosClient.put(`/users/${id}/seller-approval`, { approvalStatus }),
  setSellerSuspension: (id, isSuspended) =>
    axiosClient.put(`/users/${id}/seller-suspension`, { isSuspended }),
};
