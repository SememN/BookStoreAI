export type OrderStatus = 'NEW' | 'IN_PROGRESS' | 'DONE' | 'CANCELED';

export interface OrderItem {
    id: number;
    bookId: number;
    bookTitle: string;
    quantity: number;
    priceAtOrder: number;
}

export interface Order {
    id: number;
    customerName: string;
    customerPhone: string;
    customerEmail: string | null;
    totalAmount: number;
    status: OrderStatus;
    createdAt: string;
    items: OrderItem[];
}

export interface CreateOrderRequest {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    items: {
        bookId: number;
        quantity: number;
    }[];
}
