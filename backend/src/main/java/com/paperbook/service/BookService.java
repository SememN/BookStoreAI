package com.paperbook.service;

import com.paperbook.dto.request.CreateBookRequest;
import com.paperbook.dto.response.BookResponse;
import com.paperbook.entity.Book;
import com.paperbook.exception.ResourceNotFoundException;
import com.paperbook.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;

    public List<BookResponse> getAvailableBooks() {
        return bookRepository.findAvailableBooks()
                .stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookResponse> searchBooks(String query) {
        return bookRepository.searchBooks(query)
                .stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookResponse> getAllBooks() {
        return bookRepository.findAllBooks()
                .stream()
                .map(BookResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        return BookResponse.fromEntity(book);
    }

    @Transactional
    public BookResponse createBook(CreateBookRequest request) {
        Book book = Book.builder()
                .title(request.getTitle())
                .author(request.getAuthor())
                .price(request.getPrice())
                .stockQty(request.getStockQty())
                .imageUrl(request.getImageUrl())
                .isDeleted(false)
                .build();

        Book saved = bookRepository.save(book);
        return BookResponse.fromEntity(saved);
    }

    @Transactional
    public BookResponse updateBook(Long id, CreateBookRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));

        book.setTitle(request.getTitle());
        book.setAuthor(request.getAuthor());
        book.setPrice(request.getPrice());
        book.setStockQty(request.getStockQty());
        book.setImageUrl(request.getImageUrl());

        Book saved = bookRepository.save(book);
        return BookResponse.fromEntity(saved);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        book.setIsDeleted(true);
        bookRepository.save(book);
    }

    @Transactional
    public BookResponse restoreBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
        book.setIsDeleted(false);
        Book saved = bookRepository.save(book);
        return BookResponse.fromEntity(saved);
    }
}
