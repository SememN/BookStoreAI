import { CartProvider } from '@/contexts/CartContext';
import Header from '@/components/layout/Header';

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CartProvider>
            <Header />
            <main>{children}</main>
        </CartProvider>
    );
}
