'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authApi } from '@/services/authApi';
import styles from './page.module.css';

export default function LoginPage() {
    const router = useRouter();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ login: '', password: '' });
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await authApi.login({
                login: formData.login,
                password: formData.password,
            });

            login(response.token, response.login, response.role);
            router.push('/admin/orders');
        } catch (err) {
            setError('Неверный логин или пароль');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <form onSubmit={handleSubmit} className={styles.card}>
                <h1 className={styles.title}>PaperBook Store</h1>
                <p className={styles.subtitle}>Вход для сотрудников</p>

                {error && (
                    <div className={styles.error}>{error}</div>
                )}

                <div className={styles.formGroup}>
                    <label htmlFor="login" className={styles.label}>Логин</label>
                    <input
                        id="login"
                        type="text"
                        value={formData.login}
                        onChange={(e) => setFormData(prev => ({ ...prev, login: e.target.value }))}
                        className={styles.input}
                        required
                        autoComplete="username"
                    />
                </div>

                <div className={styles.formGroup}>
                    <label htmlFor="password" className={styles.label}>Пароль</label>
                    <input
                        id="password"
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                        className={styles.input}
                        required
                        autoComplete="current-password"
                    />
                </div>

                <button type="submit" className={styles.button} disabled={isLoading}>
                    {isLoading ? 'Вход...' : 'Войти'}
                </button>
            </form>
        </div>
    );
}
