package com.paperbook.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class CreateOrderRequest {

    @NotBlank(message = "Customer name is required")
    @Size(max = 255, message = "Name must be less than 255 characters")
    private String customerName;

    @NotBlank(message = "Phone is required")
    @Size(max = 50, message = "Phone must be less than 50 characters")
    private String customerPhone;

    @Email(message = "Invalid email format")
    private String customerEmail;

    @NotEmpty(message = "Order must have at least one item")
    @Valid
    private List<OrderItemRequest> items;

    @Data
    public static class OrderItemRequest {
        @NotNull(message = "Book ID is required")
        private Long bookId;

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;
    }
}
