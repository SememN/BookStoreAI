# Техническое Задание (SRS): Проект "PaperBook Store" (MVP)

**Версия:** 1.0 (MVP Localhost)
**Статус:** Утверждено
**Дата:** 28.01.2026

---

## 1. Введение и Бизнес-контекст

### 1.1. Описание продукта

Разработка веб-приложения для интернет-магазина бумажных книг. Система должна поддерживать полный цикл: от просмотра каталога клиентом до обработки заявки менеджером.
**Ключевая особенность MVP:** Отсутствие онлайн-оплаты (оформление заявки) и строгий учет складских остатков для предотвращения заказов отсутствующих позиций.

### 1.2. Бизнес-цели (Business Requirements)

* **BR-01:** Запуск канала продаж с гарантией наличия товара (блокировка продажи при остатке 0).
* **BR-02:** Обеспечение работы менеджеров через CRM (обработка заявок < 15 мин).
* **BR-03:** Безопасное хранение данных сотрудников (хеширование паролей).

---

## 2. Функциональные требования (Functional Requirements)

### МОДУЛЬ 1: ВИТРИНА (Для Покупателя)

#### 2.1. Каталог и Поиск

* **US-04:** Как Покупатель, я хочу видеть актуальный список книг и искать их, чтобы выбрать товар.
* **FR-CAT.01:** Система должна отображать список книг плиткой (Обложка, Название, Цена).
* **FR-CAT.02:** **Если** `stock_qty` (остаток) > 0, отображать кнопку «В корзину». **Иначе** отображать метку «Нет в наличии» и блокировать кнопку.
* **FR-CAT.03:** Реализовать поиск по подстроке в полях `Title` и `Author`.



#### 2.2. Корзина и Валидация

* **US-05:** Как Покупатель, я хочу управлять корзиной.
* **FR-CART.01:** Система должна хранить состояние корзины в `LocalStorage` браузера (чтобы не терять выбор при перезагрузке).
* **FR-CART.02:** При изменении количества товара в корзине Система должна проверять текущий остаток в БД. Нельзя выбрать больше, чем есть на складе (`Quantity <= Stock_Qty`).



#### 2.3. Оформление Заказа (Checkout)

* **US-01:** Как Покупатель, я хочу отправить заявку.
* **FR-ORD.01 (Critical):** Процесс создания заказа должен быть **транзакционным**:
1. Блокировка записей книг (`SELECT FOR UPDATE`).
2. Проверка остатков.
3. Списание остатков (`UPDATE books SET stock_qty = stock_qty - N`).
4. Создание заказа (`INSERT orders`).
5. *Если на любом шаге сбой или нехватка — полный откат транзакции.*


* **FR-ORD.02:** Заказ создается в статусе `NEW`.



---

### МОДУЛЬ 2: БЭК-ОФИС (Для Менеджера и Админа)

#### 2.4. Управление Каталогом

* **US-07:** Как Менеджер, я хочу управлять ассортиментом.
* **FR-ADM.01:** CRUD (Create, Read, Update, Delete - soft delete) для сущности «Книга».
* **FR-ADM.02:** Валидация ISBN при вводе (уникальность).
* **FR-ADM.03:** Возможность вручную править поле `Stock_Qty` (приход товара).



#### 2.5. CRM (Обработка заказов)

* **US-02:** Как Менеджер, я хочу менять статусы заказов.
* **FR-CRM.01:** Доступные переходы статусов:
* `NEW` -> `IN_PROGRESS` (Взял в работу)
* `IN_PROGRESS` -> `DONE` (Выполнен)
* `IN_PROGRESS` / `NEW` -> `CANCELED` (Отменен)


* **FR-CRM.02 (Inventory Return):** **Если** заказ переводится в статус `CANCELED`, **то** Система должна автоматически вернуть зарезервированные товары на остаток (+N к `stock_qty`).



#### 2.6. Администрирование доступа

* **US-03:** Управление сотрудниками.
* **FR-SEC.01:** Только роль `ADMIN` может создавать пользователей `MANAGER`.
* **FR-SEC.02:** Пароли хранятся исключительно в хешированном виде (bcrypt).



---

## 3. Модель Данных (Data Dictionary)

Основные сущности для БД (Реляционная модель).

**1. BOOK (Книга)**

* `id`: PK, int
* `isbn`: string(17), Unique
* `title`: string, Not Null
* `author`: string, Not Null
* `price`: decimal(10,2)
* `stock_qty`: int (>=0)
* `binding_type`: enum ('hard', 'soft')
* `cover_url`: string
* `is_active`: boolean (default true)

**2. APP_USER (Пользователи)**

* `id`: PK
* `login`: string, Unique
* `password_hash`: string
* `role`: enum ('ADMIN', 'MANAGER')

**3. SHOP_ORDER (Заказ)**

* `id`: PK
* `created_at`: timestamp
* `customer_name`: string
* `customer_phone`: string
* `status`: enum ('NEW', 'IN_PROGRESS', 'DONE', 'CANCELED')
* `manager_id`: FK -> APP_USER.id (nullable)

**4. ORDER_ITEM (Позиции заказа)**

* `order_id`: FK
* `book_id`: FK
* `quantity`: int
* `fixed_price`: decimal (цена на момент покупки)

---

## 4. Нефункциональные требования (NFR)

1. **Deployment:** Система должна запускаться через `docker-compose up` (Контейнеры: Backend, DB, Frontend-Nginx).
2. **Performance:** API создания заказа должен отрабатывать < 1 сек.
3. **Security:** API бэк-офиса закрыты JWT-токеном или Basic Auth.
4. **Compatibility:** Фронтенд должен быть адаптивным (Mobile First layout).

---

# Приложения (Артефакты)

Передай эти блоки разработчику вместе с текстом ТЗ.

### Артефакт 1: Диаграмма базы данных (ERD)

*Код для Mermaid (вставить в README или документацию):*

```mermaid
erDiagram
    APP_USER {
        int id PK
        string login UK
        string password_hash
        enum role "ADMIN, MANAGER"
    }
    BOOK {
        int id PK
        string isbn UK
        string title
        int stock_qty "Важно: >=0"
        decimal price
        boolean is_active
    }
    SHOP_ORDER {
        int id PK
        timestamp created_at
        enum status "NEW, PROCESSING, DONE, CANCELED"
        string customer_phone
        int manager_id FK "Кто обрабатывает"
    }
    ORDER_ITEM {
        int id PK
        int order_id FK
        int book_id FK
        int quantity
        decimal fixed_price
    }

    APP_USER ||--o{ SHOP_ORDER : manages
    SHOP_ORDER ||--|{ ORDER_ITEM : contains
    BOOK ||--o{ ORDER_ITEM : listed_in

```

### Артефакт 2: Sequence Diagram (Логика списания остатков)

*Показывает, как работает самое сложное требование FR-ORD.01.*

```mermaid
sequenceDiagram
    autonumber
    actor Client as Покупатель
    participant API as Backend
    participant DB as Database

    Client->>API: POST /orders (Items[])
    Note over API, DB: Start Transaction
    
    loop Для каждой книги
        API->>DB: SELECT stock_qty FROM books WHERE id=X FOR UPDATE
        DB-->>API: returns Qty
        
        alt Qty < Requested
            API-->>Client: 409 Error (Товара нет)
            API->>DB: ROLLBACK
            Note right of API: Прерываем весь процесс
        else Qty >= Requested
            API->>DB: UPDATE books SET stock_qty = stock_qty - N
        end
    end

    API->>DB: INSERT INTO orders (status='NEW')
    API->>DB: COMMIT Transaction
    DB-->>API: Success
    API-->>Client: 201 Created (Order ID)

```

### Артефакт 3: Рекомендуемая структура API (REST)

Для разработчика бэкенда:

| Метод | URL | Описание | Доступ |
| --- | --- | --- | --- |
| **GET** | `/api/books` | Получить каталог (с фильтрами) | Public |
| **GET** | `/api/books/{id}` | Детали книги | Public |
| **POST** | `/api/orders` | Создать заказ (списать остатки) | Public |
| **POST** | `/api/auth/login` | Получить токен менеджера | Public |
| **GET** | `/api/admin/orders` | Список всех заказов | Manager+ |
| **PATCH** | `/api/admin/orders/{id}` | Сменить статус заказа | Manager+ |
| **POST** | `/api/admin/books` | Создать книгу | Manager+ |
| **PUT** | `/api/admin/books/{id}` | Обновить книгу/остатки | Manager+ |
| **POST** | `/api/admin/users` | Создать сотрудника | Admin Only |