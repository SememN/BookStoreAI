'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartContext';
import { ordersApi } from '@/services/ordersApi';
import styles from './page.module.css';

export default function CartPage() {
    const router = useRouter();
    const { items, updateQuantity, removeItem, totalAmount, clearCart } = useCart();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        customerName: '',
        customerPhone: '',
        customerEmail: '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (items.length === 0) return;

        // Client-side validation
        if (!formData.customerName.trim()) {
            setError('Пожалуйста, введите ваше имя');
            return;
        }
        if (!formData.customerPhone.trim()) {
            setError('Пожалуйста, введите номер телефона');
            return;
        }

        try {
            setIsSubmitting(true);
            setError(null);

            const order = await ordersApi.create({
                customerName: formData.customerName,
                customerPhone: formData.customerPhone,
                customerEmail: formData.customerEmail || undefined,
                items: items.map(item => ({
                    bookId: item.book.id,
                    quantity: item.quantity,
                })),
            });

            clearCart();
            router.push(`/success?orderId=${order.id}`);
        } catch (err: unknown) {
            if (err instanceof Error) {
                // Parse common error messages
                if (err.message.includes('400')) {
                    setError('Пожалуйста, проверьте введённые данные');
                } else if (err.message.includes('500')) {
                    setError('Ошибка сервера. Попробуйте позже');
                } else {
                    setError(err.message);
                }
            } else {
                setError('Произошла ошибка при оформлении заказа');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <h1 className={styles.title}>Корзина</h1>
                    <div className={styles.emptyCard}>
                        <p className={styles.emptyText}>Корзина пуста</p>
                        <Link href="/" className={styles.emptyButton}>
                            Перейти в каталог
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <h1 className={styles.title}>Корзина</h1>

                <div className={styles.content}>
                    {/* Cart Items */}
                    <div className={styles.cartCard}>
                        {items.map(item => (
                            <div key={item.book.id} className={styles.cartItem}>
                                <div className={styles.itemInfo}>
                                    <span className={styles.itemTitle}>{item.book.title}</span>
                                    <span className={styles.itemAuthor}>{item.book.author}</span>
                                </div>

                                <div className={styles.itemQuantity}>
                                    <button
                                        className={styles.quantityBtn}
                                        onClick={() => updateQuantity(item.book.id, item.quantity - 1)}
                                    >
                                        −
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        className={styles.quantityBtn}
                                        onClick={() => updateQuantity(item.book.id, item.quantity + 1)}
                                        disabled={item.quantity >= item.book.stockQty}
                                    >
                                        +
                                    </button>
                                </div>

                                <div className={styles.itemPrice}>
                                    {item.book.price * item.quantity} ₽
                                </div>

                                <button
                                    className={styles.removeBtn}
                                    onClick={() => removeItem(item.book.id)}
                                    title="Удалить"
                                >
                                    ×
                                </button>
                            </div>
                        ))}

                        <div className={styles.totalRow}>
                            <span>Итого:</span>
                            <span className={styles.totalAmount}>{totalAmount} ₽</span>
                        </div>
                    </div>

                    {/* Checkout Form */}
                    <form onSubmit={handleSubmit} className={styles.checkoutCard}>
                        <h2 className={styles.checkoutTitle}>Контактная информация</h2>

                        {error && (
                            <div className={styles.errorAlert}>{error}</div>
                        )}

                        <div className={styles.formGroup}>
                            <label htmlFor="customerName" className={styles.label}>Имя *</label>
                            <input
                                id="customerName"
                                name="customerName"
                                type="text"
                                required
                                value={formData.customerName}
                                onChange={handleInputChange}
                                className={styles.input}
                                placeholder="Ваше имя"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="customerPhone" className={styles.label}>Телефон *</label>
                            <input
                                id="customerPhone"
                                name="customerPhone"
                                type="tel"
                                required
                                value={formData.customerPhone}
                                onChange={handleInputChange}
                                className={styles.input}
                                placeholder="+7 (900) 123-45-67"
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label htmlFor="customerEmail" className={styles.label}>Email</label>
                            <input
                                id="customerEmail"
                                name="customerEmail"
                                type="email"
                                value={formData.customerEmail}
                                onChange={handleInputChange}
                                className={styles.input}
                                placeholder="email@example.com"
                            />
                        </div>

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Оформление...' : 'Оформить заказ'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
