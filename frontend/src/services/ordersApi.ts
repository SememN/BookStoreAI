import { api } from './api';
import { Order, CreateOrderRequest, OrderStatus } from '@/types/order';

export const ordersApi = {
    create: (data: CreateOrderRequest) =>
        api.post<Order>('/api/orders', data),

    // Admin endpoints
    getAll: (token: string) =>
        api.get<Order[]>('/api/orders', { token }),

    getById: (id: number, token: string) =>
        api.get<Order>(`/api/orders/${id}`, { token }),

    updateStatus: (id: number, status: OrderStatus, token: string) =>
        api.patch<Order>(`/api/orders/${id}/status`, { status }, { token }),
};
