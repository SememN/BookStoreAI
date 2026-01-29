'use client';

import { useState, useEffect } from 'react';
import { Book } from '@/types/book';
import { booksApi } from '@/services/booksApi';
import BookGrid from '@/components/catalog/BookGrid';
import styles from './page.module.css';

export default function CatalogPage() {
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadBooks();
    }, []);

    const loadBooks = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await booksApi.getAvailable();
            setBooks(data);
        } catch (err) {
            setError('Не удалось загрузить каталог');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            loadBooks();
            return;
        }

        try {
            setIsLoading(true);
            const data = await booksApi.search(searchQuery);
            setBooks(data);
        } catch (err) {
            setError('Ошибка поиска');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <form onSubmit={handleSearch} className={styles.searchForm}>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск по названию или автору..."
                        className={styles.searchInput}
                    />
                    <button type="submit" className={styles.searchButton}>
                        Найти
                    </button>
                </form>

                {isLoading ? (
                    <div className={styles.loading}>Загрузка...</div>
                ) : error ? (
                    <div className={styles.error}>
                        <p>{error}</p>
                        <button onClick={loadBooks} className="btn btn-primary">
                            Попробовать снова
                        </button>
                    </div>
                ) : (
                    <BookGrid books={books} />
                )}
            </div>
        </div>
    );
}
