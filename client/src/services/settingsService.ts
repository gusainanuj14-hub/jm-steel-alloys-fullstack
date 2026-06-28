import api from './apiClient';
import { ApiEnvelope, DashboardStats, SiteSettings, EmailSettings } from '@/types';

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const { data } = await api.get<ApiEnvelope<DashboardStats>>('/dashboard/stats');
  return data.data;
};

export const getPublicSettings = async (): Promise<{ site: SiteSettings }> => {
  const { data } = await api.get<ApiEnvelope<{ site: SiteSettings }>>('/settings');
  return data.data;
};

export const getAdminSettings = async (): Promise<{ site: SiteSettings; email: EmailSettings }> => {
  const { data } = await api.get<ApiEnvelope<{ site: SiteSettings; email: EmailSettings }>>('/settings/admin');
  return data.data;
};

export const updateSiteSettings = async (payload: Partial<SiteSettings>) => {
  const { data } = await api.put<ApiEnvelope<unknown>>('/settings/site', payload);
  return data.data;
};

export const updateEmailSettings = async (payload: Partial<EmailSettings>) => {
  const { data } = await api.put<ApiEnvelope<unknown>>('/settings/email', payload);
  return data.data;
};
