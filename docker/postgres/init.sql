-- PaperBook Store Database Schema

-- Create enum types
CREATE TYPE order_status AS ENUM ('NEW', 'IN_PROGRESS', 'DONE', 'CANCELED');
CREATE TYPE user_role AS ENUM ('MANAGER', 'ADMIN');

-- Books table
CREATE TABLE IF NOT EXISTS book (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock_qty INTEGER NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table  
CREATE TABLE IF NOT EXISTS app_user (
    id BIGSERIAL PRIMARY KEY,
    login VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'MANAGER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS shop_order (
    id BIGSERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(50) NOT NULL,
    customer_email VARCHAR(255),
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_item (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES shop_order(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES book(id),
    quantity INTEGER NOT NULL,
    price_at_order DECIMAL(10, 2) NOT NULL
);

-- Indexes
CREATE INDEX idx_book_is_deleted ON book(is_deleted);
CREATE INDEX idx_book_stock ON book(stock_qty);
CREATE INDEX idx_order_status ON shop_order(status);
CREATE INDEX idx_order_created ON shop_order(created_at);
CREATE INDEX idx_order_item_order ON order_item(order_id);

-- Insert default users (passwords: admin123, manager123)
INSERT INTO app_user (login, password_hash, role) VALUES 
('admin', '$2a$10$fyZNzuYE/YHbUylXS5yk2.2t5GoRrI98WebUrP163l7Ir4w4StvAW', 'ADMIN'),
('manager', '$2a$10$sCUFhKH10Yi8FEjxKys6JOO1kelZ6V4ru1/jhC/pRkd2SP3MyDSz6', 'MANAGER');

-- Insert sample books (image_url is NULL, placeholder will be used)
INSERT INTO book (title, author, price, stock_qty) VALUES
('Мастер и Маргарита', 'Михаил Булгаков', 599.00, 15),
('Война и мир', 'Лев Толстой', 749.00, 8),
('Преступление и наказание', 'Фёдор Достоевский', 649.00, 12),
('Анна Каренина', 'Лев Толстой', 699.00, 10),
('Идиот', 'Фёдор Достоевский', 599.00, 7),
('Евгений Онегин', 'Александр Пушкин', 449.00, 20),
('Отцы и дети', 'Иван Тургенев', 499.00, 14),
('Мёртвые души', 'Николай Гоголь', 549.00, 11);
