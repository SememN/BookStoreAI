package com.paperbook.repository;

import com.paperbook.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {

    // Public catalog: only available books (not deleted, in stock)
    @Query("SELECT b FROM Book b WHERE b.isDeleted = false AND b.stockQty > 0 ORDER BY b.id")
    List<Book> findAvailableBooks();

    // Search by title or author
    @Query("SELECT b FROM Book b WHERE b.isDeleted = false AND b.stockQty > 0 " +
            "AND (LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(b.author) LIKE LOWER(CONCAT('%', :query, '%'))) ORDER BY b.id")
    List<Book> searchBooks(@Param("query") String query);

    // All books for admin (including deleted)
    @Query("SELECT b FROM Book b ORDER BY b.id")
    List<Book> findAllBooks();

    // Pessimistic lock for ordering
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Book b WHERE b.id = :id")
    Optional<Book> findByIdForUpdate(@Param("id") Long id);
}
