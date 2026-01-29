'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import styles from './page.module.css';

function SuccessContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.icon}>✓</div>
                <h1 className={styles.title}>
                    Заказ {orderId ? `#${orderId}` : ''} успешно оформлен!
                </h1>
                <p className={styles.text}>
                    Мы свяжемся с вами в ближайшее время для подтверждения заказа.
                </p>
                <Link href="/" className={styles.button}>
                    Вернуться в каталог
                </Link>
            </div>
        </div>
    );
}

export default function SuccessPage() {
    return (
        <Suspense fallback={<div className={styles.page}><div className={styles.card}>Загрузка...</div></div>}>
            <SuccessContent />
        </Suspense>
    );
}
