import { api } from './api';
import { AuthResponse, LoginRequest } from '@/types/user';

export const authApi = {
    login: (data: LoginRequest) =>
        api.post<AuthResponse>('/api/auth/login', data),

    me: (token: string) =>
        api.get<AuthResponse>('/api/auth/me', { token }),
};
