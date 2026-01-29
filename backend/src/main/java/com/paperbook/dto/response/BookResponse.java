package com.paperbook.dto.response;

import com.paperbook.entity.Book;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;

@Data
@Builder
public class BookResponse {
    private Long id;
    private String title;
    private String author;
    private BigDecimal price;
    private Integer stockQty;
    private String imageUrl;
    private Boolean isDeleted;

    public static BookResponse fromEntity(Book book) {
        return BookResponse.builder()
                .id(book.getId())
                .title(book.getTitle())
                .author(book.getAuthor())
                .price(book.getPrice())
                .stockQty(book.getStockQty())
                .imageUrl(book.getImageUrl())
                .isDeleted(book.getIsDeleted())
                .build();
    }
}
