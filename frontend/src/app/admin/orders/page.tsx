'use client';

import { useState, useEffect } from 'react';
import { Order, OrderStatus } from '@/types/order';
import { ordersApi } from '@/services/ordersApi';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import styles from './page.module.css';

const statusLabels: Record<OrderStatus, string> = {
    NEW: 'Новый',
    IN_PROGRESS: 'В работе',
    DONE: 'Выполнен',
    CANCELED: 'Отменён',
};

const statusOptions: OrderStatus[] = ['NEW', 'IN_PROGRESS', 'DONE', 'CANCELED'];

export default function OrdersPage() {
    const { token } = useAuth();
    const { showToast } = useToast();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadOrders();
    }, [token]);

    const loadOrders = async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            const data = await ordersApi.getAll(token);
            setOrders(data);
        } catch (err) {
            setError('Не удалось загрузить заказы');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
        if (!token) return;

        try {
            const updated = await ordersApi.updateStatus(orderId, newStatus, token);
            setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
            showToast(`Статус заказа #${orderId} изменён на "${statusLabels[newStatus]}"`, 'success');
        } catch (err) {
            console.error('Failed to update status:', err);
            showToast('Не удалось обновить статус', 'error');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (isLoading) {
        return <div className={styles.loading}>Загрузка заказов...</div>;
    }

    if (error) {
        return (
            <div className={styles.error}>
                <p>{error}</p>
                <button onClick={loadOrders} className="btn btn-primary">Повторить</button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1 className={styles.title}>Заказы</h1>
                <span className={styles.count}>{orders.length} заказов</span>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Дата</th>
                            <th>Клиент</th>
                            <th>Телефон</th>
                            <th>Позиции</th>
                            <th>Сумма</th>
                            <th>Статус</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map(order => (
                            <tr key={order.id}>
                                <td className={styles.orderId}>#{order.id}</td>
                                <td>{formatDate(order.createdAt)}</td>
                                <td>{order.customerName}</td>
                                <td>{order.customerPhone}</td>
                                <td>
                                    <div className={styles.itemsList}>
                                        {order.items.map(item => (
                                            <span key={item.id} className={styles.itemLine}>
                                                {item.bookTitle} × {item.quantity}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className={styles.amount}>{order.totalAmount} ₽</td>
                                <td>
                                    <select
                                        value={order.status}
                                        onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                                        className={`${styles.statusSelect} ${styles[`status${order.status}`]}`}
                                    >
                                        {statusOptions.map(status => (
                                            <option key={status} value={status}>
                                                {statusLabels[status]}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {orders.length === 0 && (
                <div className={styles.empty}>Заказов пока нет</div>
            )}
        </div>
    );
}
