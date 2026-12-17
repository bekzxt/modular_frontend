import { http } from '@/shared/api/httpClient';
import type { User } from '@/shared/api/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  login: (payload: LoginPayload) => http.post<LoginResponse>('/auth/login', payload),
  me: () => http.get<User>('/me'),
};
