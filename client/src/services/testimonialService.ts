import api from './apiClient';
import { ApiEnvelope, Testimonial } from '@/types';

export const getTestimonials = async (all = false): Promise<Testimonial[]> => {
  const { data } = await api.get<ApiEnvelope<Testimonial[]>>('/testimonials', {
    params: all ? { all: 'true' } : undefined,
  });
  return data.data;
};

export const createTestimonial = async (formData: FormData): Promise<Testimonial> => {
  const { data } = await api.post<ApiEnvelope<Testimonial>>('/testimonials', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const updateTestimonial = async (id: string, formData: FormData): Promise<Testimonial> => {
  const { data } = await api.put<ApiEnvelope<Testimonial>>(`/testimonials/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const deleteTestimonial = async (id: string): Promise<void> => {
  await api.delete(`/testimonials/${id}`);
};
