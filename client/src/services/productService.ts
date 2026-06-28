import api from './apiClient';
import { ApiEnvelope, PaginatedEnvelope, Product } from '@/types';

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  featured?: boolean;
  sort?: string;
}

export const getProducts = async (params: ProductQueryParams = {}): Promise<PaginatedEnvelope<Product>> => {
  const { data } = await api.get<PaginatedEnvelope<Product>>('/products', { params });
  return data;
};

export const getProductBySlug = async (slug: string): Promise<Product> => {
  const { data } = await api.get<ApiEnvelope<Product>>(`/products/${slug}`);
  return data.data;
};

export const getProductById = async (id: string): Promise<Product> => {
  const { data } = await api.get<ApiEnvelope<Product>>(`/products/id/${id}`);
  return data.data;
};

export const createProduct = async (formData: FormData): Promise<Product> => {
  const { data } = await api.post<ApiEnvelope<Product>>('/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const updateProduct = async (id: string, formData: FormData): Promise<Product> => {
  const { data } = await api.put<ApiEnvelope<Product>>(`/products/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const deleteProduct = async (id: string): Promise<void> => {
  await api.delete(`/products/${id}`);
};

export const exportProductsCSV = (): string => `${api.defaults.baseURL}/products/export/csv`;
