package com.paperbook.service;

import com.paperbook.dto.request.CreateOrderRequest;
import com.paperbook.dto.request.UpdateOrderStatusRequest;
import com.paperbook.dto.response.OrderResponse;
import com.paperbook.entity.Book;
import com.paperbook.entity.OrderItem;
import com.paperbook.entity.ShopOrder;
import com.paperbook.entity.enums.OrderStatus;
import com.paperbook.exception.InsufficientStockException;
import com.paperbook.exception.ResourceNotFoundException;
import com.paperbook.repository.BookRepository;
import com.paperbook.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAllOrderByCreatedAtDesc()
                .stream()
                .map(OrderResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public OrderResponse getOrderById(Long id) {
        ShopOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));
        return OrderResponse.fromEntity(order);
    }

    /**
     * Creates an order with transactional stock locking.
     * Uses SELECT FOR UPDATE to prevent overselling in concurrent scenarios.
     */
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        log.info("Creating order for customer: {}", request.getCustomerName());

        ShopOrder order = ShopOrder.builder()
                .customerName(request.getCustomerName())
                .customerPhone(request.getCustomerPhone())
                .customerEmail(request.getCustomerEmail())
                .status(OrderStatus.NEW)
                .build();

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CreateOrderRequest.OrderItemRequest itemRequest : request.getItems()) {
            // Pessimistic lock on the book row
            Book book = bookRepository.findByIdForUpdate(itemRequest.getBookId())
                    .orElseThrow(() -> new ResourceNotFoundException("Book", itemRequest.getBookId()));

            // Check if book is deleted
            if (book.getIsDeleted()) {
                throw new ResourceNotFoundException("Book", itemRequest.getBookId());
            }

            // Check stock availability
            if (book.getStockQty() < itemRequest.getQuantity()) {
                throw new InsufficientStockException(
                        book.getId(),
                        itemRequest.getQuantity(),
                        book.getStockQty());
            }

            // Decrement stock
            book.setStockQty(book.getStockQty() - itemRequest.getQuantity());
            bookRepository.save(book);

            // Create order item
            OrderItem item = OrderItem.builder()
                    .book(book)
                    .quantity(itemRequest.getQuantity())
                    .priceAtOrder(book.getPrice())
                    .build();

            order.addItem(item);

            // Calculate total
            totalAmount = totalAmount.add(
                    book.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }

        order.setTotalAmount(totalAmount);
        ShopOrder savedOrder = orderRepository.save(order);

        log.info("Order created successfully with ID: {}", savedOrder.getId());
        return OrderResponse.fromEntity(savedOrder);
    }

    /**
     * Updates order status. Handles stock return on cancellation.
     */
    @Transactional
    public OrderResponse updateOrderStatus(Long id, UpdateOrderStatusRequest request) {
        ShopOrder order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order", id));

        OrderStatus oldStatus = order.getStatus();
        OrderStatus newStatus = request.getStatus();

        // Return stock to inventory when canceling
        if (newStatus == OrderStatus.CANCELED && oldStatus != OrderStatus.CANCELED) {
            returnStockToInventory(order);
        }

        order.setStatus(newStatus);
        ShopOrder savedOrder = orderRepository.save(order);

        log.info("Order {} status changed from {} to {}", id, oldStatus, newStatus);
        return OrderResponse.fromEntity(savedOrder);
    }

    private void returnStockToInventory(ShopOrder order) {
        for (OrderItem item : order.getItems()) {
            Book book = bookRepository.findByIdForUpdate(item.getBook().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Book", item.getBook().getId()));

            book.setStockQty(book.getStockQty() + item.getQuantity());
            bookRepository.save(book);

            log.info("Returned {} units of book {} to inventory", item.getQuantity(), book.getId());
        }
    }
}
