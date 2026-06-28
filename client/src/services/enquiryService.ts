import api from './apiClient';
import { ApiEnvelope, PaginatedEnvelope, ContactEnquiry, QuoteRequest, EnquiryStatus, QuoteStatus } from '@/types';

// ── Contact enquiries ──

export interface ContactFormPayload {
  fullName: string;
  company?: string;
  phone: string;
  email: string;
  productInterested: string;
  message: string;
  website?: string; // honeypot — must stay empty
}

export const submitContactForm = async (payload: ContactFormPayload): Promise<{ id: string }> => {
  const { data } = await api.post<ApiEnvelope<{ id: string }>>('/contact', payload);
  return data.data;
};

export const getContactEnquiries = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: EnquiryStatus;
  sort?: string;
}): Promise<PaginatedEnvelope<ContactEnquiry>> => {
  const { data } = await api.get<PaginatedEnvelope<ContactEnquiry>>('/contact', { params });
  return data;
};

export const updateContactEnquiry = async (id: string, status: EnquiryStatus): Promise<ContactEnquiry> => {
  const { data } = await api.put<ApiEnvelope<ContactEnquiry>>(`/contact/${id}`, { status });
  return data.data;
};

export const deleteContactEnquiry = async (id: string): Promise<void> => {
  await api.delete(`/contact/${id}`);
};

export const exportContactEnquiriesCSV = (): string => `${api.defaults.baseURL}/contact/export/csv`;

// ── Quote requests ──

export interface QuoteFormPayload {
  customerName: string;
  company?: string;
  email: string;
  phone: string;
  products: { productName: string; quantity: string }[];
  quantity: string;
  deliveryLocation: string;
  remarks?: string;
  website?: string; // honeypot
}

export const submitQuoteRequest = async (payload: QuoteFormPayload): Promise<{ id: string }> => {
  const { data } = await api.post<ApiEnvelope<{ id: string }>>('/quote', payload);
  return data.data;
};

export const getQuoteRequests = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: QuoteStatus;
}): Promise<PaginatedEnvelope<QuoteRequest>> => {
  const { data } = await api.get<PaginatedEnvelope<QuoteRequest>>('/quote', { params });
  return data;
};

export const updateQuoteRequest = async (id: string, status: QuoteStatus): Promise<QuoteRequest> => {
  const { data } = await api.put<ApiEnvelope<QuoteRequest>>(`/quote/${id}`, { status });
  return data.data;
};

export const deleteQuoteRequest = async (id: string): Promise<void> => {
  await api.delete(`/quote/${id}`);
};

export const exportQuoteRequestsCSV = (): string => `${api.defaults.baseURL}/quote/export/csv`;
