'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import styles from './AdminHeader.module.css';

export default function AdminHeader() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        router.push('/admin/login');
    };

    const navItems = [
        { href: '/admin/orders', label: 'Заказы', icon: '📋' },
        { href: '/admin/books', label: 'Книги', icon: '📚' },
        { href: '/admin/users', label: 'Пользователи', icon: '👥', adminOnly: true },
    ];

    const filteredNav = navItems.filter(
        item => !item.adminOnly || user?.role === 'ADMIN'
    );

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <div className={styles.left}>
                    <Link href="/admin/orders" className={styles.logo}>
                        PaperBook Store
                    </Link>

                    <nav className={styles.nav}>
                        {filteredNav.map(item => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`${styles.navItem} ${pathname === item.href ? styles.active : ''}`}
                            >
                                <span className={styles.navIcon}>{item.icon}</span>
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className={styles.right}>
                    <span className={styles.userInfo}>
                        {user?.login} ({user?.role})
                    </span>
                    <button onClick={handleLogout} className={styles.logoutBtn}>
                        <span className={styles.logoutIcon}>🚪</span>
                        Выйти
                    </button>
                </div>
            </div>
        </header>
    );
}
