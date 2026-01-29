'use client';

import { useState, useEffect } from 'react';
import { User, UserRole } from '@/types/user';
import { usersApi } from '@/services/usersApi';
import { useAuth } from '@/contexts/AuthContext';
import styles from './page.module.css';

interface UserFormData {
    login: string;
    password: string;
    role: UserRole;
}

const emptyForm: UserFormData = {
    login: '',
    password: '',
    role: 'MANAGER',
};

export default function UsersPage() {
    const { token, user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<UserFormData>(emptyForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadUsers();
    }, [token]);

    const loadUsers = async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            const data = await usersApi.getAll(token);
            setUsers(data);
        } catch (err) {
            setError('Не удалось загрузить пользователей');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const openCreateModal = () => {
        setFormData(emptyForm);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setFormData(emptyForm);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        try {
            setIsSubmitting(true);
            const created = await usersApi.create(formData, token);
            setUsers(prev => [...prev, created]);
            closeModal();
        } catch (err) {
            console.error('Failed to create user:', err);
            alert('Не удалось создать пользователя');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (user: User) => {
        if (!token) return;
        if (user.login === currentUser?.login) {
            alert('Нельзя удалить самого себя');
            return;
        }
        if (!confirm(`Удалить пользователя "${user.login}"?`)) return;

        try {
            await usersApi.delete(user.id, token);
            setUsers(prev => prev.filter(u => u.id !== user.id));
        } catch (err) {
            console.error('Failed to delete user:', err);
            alert('Не удалось удалить пользователя');
        }
    };

    if (isLoading) {
        return <div className={styles.loading}>Загрузка пользователей...</div>;
    }

    if (error) {
        return (
            <div className={styles.error}>
                <p>{error}</p>
                <button onClick={loadUsers} className="btn btn-primary">Повторить</button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h1 className={styles.title}>Пользователи</h1>
                <button onClick={openCreateModal} className={styles.addButton}>
                    + Добавить пользователя
                </button>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Логин</th>
                            <th>Роль</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td className={styles.login}>
                                    {user.login}
                                    {user.login === currentUser?.login && (
                                        <span className={styles.youBadge}>(вы)</span>
                                    )}
                                </td>
                                <td>
                                    <span className={user.role === 'ADMIN' ? styles.badgeAdmin : styles.badgeManager}>
                                        {user.role === 'ADMIN' ? 'Администратор' : 'Менеджер'}
                                    </span>
                                </td>
                                <td>
                                    {user.login !== currentUser?.login && (
                                        <button
                                            onClick={() => handleDelete(user)}
                                            className={styles.deleteBtn}
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2>Добавить пользователя</h2>
                            <button onClick={closeModal} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.modalBody}>
                            <div className={styles.formGroup}>
                                <label htmlFor="login" className={styles.label}>Логин *</label>
                                <input
                                    id="login"
                                    type="text"
                                    required
                                    minLength={3}
                                    value={formData.login}
                                    onChange={(e) => setFormData(prev => ({ ...prev, login: e.target.value }))}
                                    className={styles.input}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="password" className={styles.label}>Пароль *</label>
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    minLength={6}
                                    value={formData.password}
                                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                                    className={styles.input}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="role" className={styles.label}>Роль *</label>
                                <select
                                    id="role"
                                    value={formData.role}
                                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as UserRole }))}
                                    className={styles.select}
                                >
                                    <option value="MANAGER">Менеджер</option>
                                    <option value="ADMIN">Администратор</option>
                                </select>
                            </div>

                            <div className={styles.modalFooter}>
                                <button type="button" onClick={closeModal} className={styles.cancelBtn}>
                                    Отмена
                                </button>
                                <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
                                    {isSubmitting ? 'Создание...' : 'Создать'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
