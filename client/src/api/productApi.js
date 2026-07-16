import axiosClient from './axiosClient';

export const productApi = {
  getProducts: (params) => axiosClient.get('/products', { params }),
  getProductBySlug: (slug) => axiosClient.get(`/products/${slug}`),
  getSellerProducts: (params) => axiosClient.get('/products/seller/mine', { params }),
  createProduct: (formData) =>
    axiosClient.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProduct: (id, formData) =>
    axiosClient.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteProduct: (id) => axiosClient.delete(`/products/${id}`),
  removeImage: (id, publicId) => axiosClient.delete(`/products/${id}/images/${publicId}`),
  addReview: (id, data) => axiosClient.post(`/products/${id}/reviews`, data),
  updateReview: (id, data) => axiosClient.put(`/products/${id}/reviews`, data),
  deleteReview: (id) => axiosClient.delete(`/products/${id}/reviews`),
  getPending: () => axiosClient.get('/products/admin/pending'),
  setApproval: (id, status) => axiosClient.put(`/products/admin/${id}/approval`, { status }),
};
