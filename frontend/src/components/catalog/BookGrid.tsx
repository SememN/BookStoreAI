import { Book } from '@/types/book';
import BookCard from './BookCard';
import styles from './BookGrid.module.css';

interface BookGridProps {
    books: Book[];
}

export default function BookGrid({ books }: BookGridProps) {
    if (books.length === 0) {
        return (
            <div className={styles.empty}>
                <p>Книг не найдено</p>
            </div>
        );
    }

    return (
        <div className={styles.grid}>
            {books.map(book => (
                <BookCard key={book.id} book={book} />
            ))}
        </div>
    );
}
