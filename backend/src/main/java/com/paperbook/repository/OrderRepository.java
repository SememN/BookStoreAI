package com.paperbook.repository;

import com.paperbook.entity.ShopOrder;
import com.paperbook.entity.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<ShopOrder, Long> {

    @Query("SELECT o FROM ShopOrder o ORDER BY o.createdAt DESC")
    List<ShopOrder> findAllOrderByCreatedAtDesc();

    List<ShopOrder> findByStatus(OrderStatus status);
}
