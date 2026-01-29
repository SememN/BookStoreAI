export interface Book {
    id: number;
    title: string;
    author: string;
    price: number;
    stockQty: number;
    imageUrl: string | null;
    isDeleted: boolean;
}

export interface CartItem {
    book: Book;
    quantity: number;
}

export interface Cart {
    items: CartItem[];
}
