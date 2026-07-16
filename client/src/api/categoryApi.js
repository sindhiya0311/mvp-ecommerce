import axiosClient from './axiosClient';

export const categoryApi = {
  getCategories: () => axiosClient.get('/categories'),
  createCategory: (formData) =>
    axiosClient.post('/categories', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateCategory: (id, formData) =>
    axiosClient.put(`/categories/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteCategory: (id) => axiosClient.delete(`/categories/${id}`),
};
