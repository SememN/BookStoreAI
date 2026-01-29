'use client';

import Image from 'next/image';
import { Book } from '@/types/book';
import { useCart } from '@/contexts/CartContext';
import styles from './BookCard.module.css';

interface BookCardProps {
    book: Book;
}

export default function BookCard({ book }: BookCardProps) {
    const { addItem, items } = useCart();

    const cartItem = items.find(item => item.book.id === book.id);
    const inCart = !!cartItem;

    const handleAddToCart = () => {
        addItem(book);
    };

    // Placeholder image if no URL
    const imageUrl = book.imageUrl || '/images/book-placeholder.svg';

    return (
        <article className={styles.card}>
            <div className={styles.imageContainer}>
                <Image
                    src={imageUrl}
                    alt={book.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={styles.image}
                    unoptimized
                />
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{book.title}</h3>
                <p className={styles.author}>{book.author}</p>

                <div className={styles.footer}>
                    <span className={styles.price}>{book.price} ₽</span>

                    <button
                        className={`${styles.button} ${inCart ? styles.buttonInCart : ''}`}
                        onClick={handleAddToCart}
                    >
                        <svg className={styles.buttonIcon} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M6 14C6.36819 14 6.66667 13.7015 6.66667 13.3333C6.66667 12.9651 6.36819 12.6667 6 12.6667C5.63181 12.6667 5.33333 12.9651 5.33333 13.3333C5.33333 13.7015 5.63181 14 6 14Z" />
                            <path d="M13.3333 14C13.7015 14 14 13.7015 14 13.3333C14 12.9651 13.7015 12.6667 13.3333 12.6667C12.9651 12.6667 12.6667 12.9651 12.6667 13.3333C12.6667 13.7015 12.9651 14 13.3333 14Z" />
                            <path d="M0.666672 0.666672H3.33334L5.12001 9.59334C5.18096 9.90027 5.34794 10.176 5.59171 10.3722C5.83546 10.5684 6.14047 10.6727 6.45334 10.6667H12.9333C13.2462 10.6727 13.5512 10.5684 13.795 10.3722C14.0387 10.176 14.2057 9.90027 14.2667 9.59334L15.3333 4.00001H4.00001" />
                        </svg>
                        <span>{inCart ? `В корзине (${cartItem.quantity})` : 'В корзину'}</span>
                    </button>
                </div>
            </div>
        </article>
    );
}
