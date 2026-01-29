'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import AdminHeader from '@/components/layout/AdminHeader';

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const { isAuthenticated, isLoading, user } = useAuth();

    useEffect(() => {
        if (!isLoading && !isAuthenticated && pathname !== '/admin/login') {
            router.push('/admin/login');
        }
    }, [isAuthenticated, isLoading, pathname, router]);

    // Check admin access for users page
    useEffect(() => {
        if (!isLoading && isAuthenticated && pathname === '/admin/users' && user?.role !== 'ADMIN') {
            router.push('/admin/orders');
        }
    }, [isLoading, isAuthenticated, pathname, user, router]);

    if (isLoading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh'
            }}>
                Загрузка...
            </div>
        );
    }

    // Login page doesn't show header
    if (pathname === '/admin/login') {
        return <>{children}</>;
    }

    if (!isAuthenticated) {
        return null;
    }

    return (
        <>
            <AdminHeader />
            <main style={{
                padding: 'var(--spacing-md)',
                maxWidth: '1400px',
                margin: '0 auto'
            }}>
                {children}
            </main>
        </>
    );
}

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <ToastProvider>
                <AdminLayoutContent>{children}</AdminLayoutContent>
            </ToastProvider>
        </AuthProvider>
    );
}

