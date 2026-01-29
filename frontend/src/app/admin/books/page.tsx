'use client';

import { useState, useEffect } from 'react';
import { Book } from '@/types/book';
import { booksApi } from '@/services/booksApi';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import styles from './page.module.css';

interface BookFormData {
    title: string;
    author: string;
    price: string;
    stockQty: string;
    imageUrl: string;
}

const emptyForm: BookFormData = {
    title: '',
    author: '',
    price: '',
    stockQty: '',
    imageUrl: '',
};

type FilterType = 'all' | 'active' | 'deleted';

export default function BooksPage() {
    const { token } = useAuth();
    const { showToast } = useToast();
    const [books, setBooks] = useState<Book[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<FilterType>('active');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState<Book | null>(null);
    const [formData, setFormData] = useState<BookFormData>(emptyForm);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        loadBooks();
    }, [token]);

    const loadBooks = async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            const data = await booksApi.getAll(token);
            setBooks(data);
        } catch (err) {
            setError('Не удалось загрузить книги');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredBooks = books.filter(book => {
        if (filter === 'all') return true;
        if (filter === 'active') return !book.isDeleted;
        if (filter === 'deleted') return book.isDeleted;
        return true;
    });

    const openCreateModal = () => {
        setEditingBook(null);
        setFormData(emptyForm);
        setIsModalOpen(true);
    };

    const openEditModal = (book: Book) => {
        setEditingBook(book);
        setFormData({
            title: book.title,
            author: book.author,
            price: book.price.toString(),
            stockQty: book.stockQty.toString(),
            imageUrl: book.imageUrl || '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBook(null);
        setFormData(emptyForm);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token) return;

        const bookData = {
            title: formData.title,
            author: formData.author,
            price: parseFloat(formData.price),
            stockQty: parseInt(formData.stockQty),
            imageUrl: formData.imageUrl || null,
        };

        try {
            setIsSubmitting(true);

            if (editingBook) {
                const updated = await booksApi.update(editingBook.id, bookData, token);
                setBooks(prev => prev.map(b => b.id === editingBook.id ? updated : b));
                showToast(`Книга "${bookData.title}" обновлена`, 'success');
            } else {
                const created = await booksApi.create(bookData, token);
                setBooks(prev => [...prev, created]);
                showToast(`Книга "${bookData.title}" добавлена`, 'success');
            }

            closeModal();
        } catch (err) {
            console.error('Failed to save book:', err);
            showToast('Не удалось сохранить книгу', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (book: Book) => {
        if (!token) return;
        if (!confirm(`Удалить "${book.title}"?`)) return;

        try {
            await booksApi.delete(book.id, token);
            setBooks(prev => prev.map(b =>
                b.id === book.id ? { ...b, isDeleted: true } : b
            ));
            showToast(`Книга "${book.title}" удалена`, 'success');
        } catch (err) {
            console.error('Failed to delete book:', err);
            showToast('Не удалось удалить книгу', 'error');
        }
    };

    const handleRestore = async (book: Book) => {
        if (!token) return;

        try {
            const restored = await booksApi.restore(book.id, token);
            setBooks(prev => prev.map(b =>
                b.id === book.id ? restored : b
            ));
            showToast(`Книга "${book.title}" восстановлена`, 'success');
        } catch (err) {
            console.error('Failed to restore book:', err);
            showToast('Не удалось восстановить книгу', 'error');
        }
    };

    if (isLoading) {
        return <div className={styles.loading}>Загрузка книг...</div>;
    }

    if (error) {
        return (
            <div className={styles.error}>
                <p>{error}</p>
                <button onClick={loadBooks} className="btn btn-primary">Повторить</button>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <h1 className={styles.title}>Книги</h1>
                    <div className={styles.filterTabs}>
                        <button
                            className={`${styles.filterTab} ${filter === 'active' ? styles.filterTabActive : ''}`}
                            onClick={() => setFilter('active')}
                        >
                            Активные ({books.filter(b => !b.isDeleted).length})
                        </button>
                        <button
                            className={`${styles.filterTab} ${filter === 'deleted' ? styles.filterTabActive : ''}`}
                            onClick={() => setFilter('deleted')}
                        >
                            Удалённые ({books.filter(b => b.isDeleted).length})
                        </button>
                        <button
                            className={`${styles.filterTab} ${filter === 'all' ? styles.filterTabActive : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            Все ({books.length})
                        </button>
                    </div>
                </div>
                <button onClick={openCreateModal} className={styles.addButton}>
                    + Добавить книгу
                </button>
            </div>

            <div className={styles.tableWrapper}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Автор</th>
                            <th>Цена</th>
                            <th>Остаток</th>
                            <th>Статус</th>
                            <th>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredBooks.map(book => (
                            <tr key={book.id} className={book.isDeleted ? styles.deletedRow : ''}>
                                <td>{book.id}</td>
                                <td className={styles.bookTitle}>{book.title}</td>
                                <td>{book.author}</td>
                                <td>{book.price} ₽</td>
                                <td>
                                    <span className={book.stockQty === 0 ? styles.outOfStock : ''}>
                                        {book.stockQty}
                                    </span>
                                </td>
                                <td>
                                    <span className={book.isDeleted ? styles.badgeDeleted : styles.badgeActive}>
                                        {book.isDeleted ? 'Удалена' : 'Активна'}
                                    </span>
                                </td>
                                <td>
                                    <div className={styles.actions}>
                                        {!book.isDeleted ? (
                                            <>
                                                <button
                                                    onClick={() => openEditModal(book)}
                                                    className={styles.actionBtn}
                                                    title="Редактировать"
                                                >
                                                    ✏️
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(book)}
                                                    className={styles.actionBtn}
                                                    title="Удалить"
                                                >
                                                    🗑️
                                                </button>
                                            </>
                                        ) : (
                                            <button
                                                onClick={() => handleRestore(book)}
                                                className={styles.restoreBtn}
                                                title="Восстановить"
                                            >
                                                ♻️ Восстановить
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {filteredBooks.length === 0 && (
                <div className={styles.empty}>
                    {filter === 'deleted' ? 'Нет удалённых книг' : 'Книг пока нет'}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className={styles.modalOverlay} onClick={closeModal}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <h2>{editingBook ? 'Редактировать книгу' : 'Добавить книгу'}</h2>
                            <button onClick={closeModal} className={styles.closeBtn}>×</button>
                        </div>

                        <form onSubmit={handleSubmit} className={styles.modalBody}>
                            <div className={styles.formGroup}>
                                <label htmlFor="title" className={styles.label}>Название *</label>
                                <input
                                    id="title"
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                    className={styles.input}
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="author" className={styles.label}>Автор *</label>
                                <input
                                    id="author"
                                    type="text"
                                    required
                                    value={formData.author}
                                    onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
                                    className={styles.input}
                                />
                            </div>

                            <div className={styles.formRow}>
                                <div className={styles.formGroup}>
                                    <label htmlFor="price" className={styles.label}>Цена *</label>
                                    <input
                                        id="price"
                                        type="number"
                                        required
                                        min="0"
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                                        className={styles.input}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="stockQty" className={styles.label}>Остаток *</label>
                                    <input
                                        id="stockQty"
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.stockQty}
                                        onChange={(e) => setFormData(prev => ({ ...prev, stockQty: e.target.value }))}
                                        className={styles.input}
                                    />
                                </div>
                            </div>

                            <div className={styles.formGroup}>
                                <label htmlFor="imageUrl" className={styles.label}>URL изображения</label>
                                <input
                                    id="imageUrl"
                                    type="url"
                                    value={formData.imageUrl}
                                    onChange={(e) => setFormData(prev => ({ ...prev, imageUrl: e.target.value }))}
                                    className={styles.input}
                                    placeholder="https://example.com/image.jpg"
                                />
                                {formData.imageUrl && (
                                    <div className={styles.imagePreview}>
                                        <img
                                            src={formData.imageUrl}
                                            alt="Preview"
                                            onError={(e) => e.currentTarget.style.display = 'none'}
                                        />
                                    </div>
                                )}
                            </div>

                            <div className={styles.modalFooter}>
                                <button type="button" onClick={closeModal} className={styles.cancelBtn}>
                                    Отмена
                                </button>
                                <button type="submit" disabled={isSubmitting} className={styles.submitBtn}>
                                    {isSubmitting ? 'Сохранение...' : 'Сохранить'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
