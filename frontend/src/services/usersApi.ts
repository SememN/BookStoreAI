import { api } from './api';
import { User, CreateUserRequest } from '@/types/user';

export const usersApi = {
    getAll: (token: string) =>
        api.get<User[]>('/api/users', { token }),

    getById: (id: number, token: string) =>
        api.get<User>(`/api/users/${id}`, { token }),

    create: (data: CreateUserRequest, token: string) =>
        api.post<User>('/api/users', data, { token }),

    delete: (id: number, token: string) =>
        api.delete(`/api/users/${id}`, { token }),
};
