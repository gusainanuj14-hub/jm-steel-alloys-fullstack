import api, { setAccessToken, clearAccessToken } from './apiClient';
import { ApiEnvelope, AdminUser } from '@/types';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  admin: AdminUser;
}

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const { data } = await api.post<ApiEnvelope<LoginResponse>>('/auth/login', payload);
  setAccessToken(data.data.accessToken);
  return data.data;
};

export const logout = async (): Promise<void> => {
  try {
    await api.post('/auth/logout');
  } finally {
    clearAccessToken();
  }
};

export const getProfile = async (): Promise<AdminUser> => {
  const { data } = await api.get<ApiEnvelope<AdminUser>>('/auth/me');
  return data.data;
};

export const refreshSession = async (): Promise<string> => {
  const { data } = await api.post<ApiEnvelope<{ accessToken: string }>>('/auth/refresh');
  setAccessToken(data.data.accessToken);
  return data.data.accessToken;
};
