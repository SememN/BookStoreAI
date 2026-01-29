package com.paperbook.exception;

public class InsufficientStockException extends RuntimeException {

    private final Long bookId;
    private final Integer requested;
    private final Integer available;

    public InsufficientStockException(Long bookId, Integer requested, Integer available) {
        super(String.format("Insufficient stock for book ID %d: requested %d, available %d",
                bookId, requested, available));
        this.bookId = bookId;
        this.requested = requested;
        this.available = available;
    }

    public Long getBookId() {
        return bookId;
    }

    public Integer getRequested() {
        return requested;
    }

    public Integer getAvailable() {
        return available;
    }
}
