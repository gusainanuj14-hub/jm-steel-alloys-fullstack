import api from './apiClient';
import { ApiEnvelope, Category } from '@/types';

export const getCategories = async (): Promise<Category[]> => {
  const { data } = await api.get<ApiEnvelope<Category[]>>('/categories');
  return data.data;
};

export const getCategoryById = async (id: string): Promise<Category> => {
  const { data } = await api.get<ApiEnvelope<Category>>(`/categories/${id}`);
  return data.data;
};

export const createCategory = async (payload: { name: string; description: string }): Promise<Category> => {
  const { data } = await api.post<ApiEnvelope<Category>>('/categories', payload);
  return data.data;
};

export const updateCategory = async (
  id: string,
  payload: { name?: string; description?: string }
): Promise<Category> => {
  const { data } = await api.put<ApiEnvelope<Category>>(`/categories/${id}`, payload);
  return data.data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};
