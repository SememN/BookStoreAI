import { api } from './api';
import { Book } from '@/types/book';

export const booksApi = {
    getAvailable: () => api.get<Book[]>('/api/books'),

    search: (query: string) => api.get<Book[]>(`/api/books/search?q=${encodeURIComponent(query)}`),

    getById: (id: number) => api.get<Book>(`/api/books/${id}`),

    // Admin endpoints
    getAll: (token: string) => api.get<Book[]>('/api/books/all', { token }),

    create: (data: Omit<Book, 'id' | 'isDeleted'>, token: string) =>
        api.post<Book>('/api/books', data, { token }),

    update: (id: number, data: Omit<Book, 'id' | 'isDeleted'>, token: string) =>
        api.put<Book>(`/api/books/${id}`, data, { token }),

    delete: (id: number, token: string) =>
        api.delete(`/api/books/${id}`, { token }),

    restore: (id: number, token: string) =>
        api.post<Book>(`/api/books/${id}/restore`, {}, { token }),
};

