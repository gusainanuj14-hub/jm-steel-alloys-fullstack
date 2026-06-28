import api from './apiClient';
import { ApiEnvelope, Industry } from '@/types';

export const getIndustries = async (): Promise<Industry[]> => {
  const { data } = await api.get<ApiEnvelope<Industry[]>>('/industries');
  return data.data;
};

export const getIndustryById = async (id: string): Promise<Industry> => {
  const { data } = await api.get<ApiEnvelope<Industry>>(`/industries/${id}`);
  return data.data;
};

export const createIndustry = async (formData: FormData): Promise<Industry> => {
  const { data } = await api.post<ApiEnvelope<Industry>>('/industries', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const updateIndustry = async (id: string, formData: FormData): Promise<Industry> => {
  const { data } = await api.put<ApiEnvelope<Industry>>(`/industries/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const deleteIndustry = async (id: string): Promise<void> => {
  await api.delete(`/industries/${id}`);
};
