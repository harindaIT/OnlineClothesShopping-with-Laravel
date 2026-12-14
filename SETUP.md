# Clothes Shopping System - Setup Instructions

## Database Setup

1. Create a MySQL database named `clothes_shop` (or your preferred name)
2. Update the `.env` file in the Laravel backend with your database credentials:
   ```
   DB_DATABASE=clothes_shop
   DB_USERNAME=root
   DB_PASSWORD=your_password
   ```

3. Run migrations:
   ```bash
   cd "PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM"
   php artisan migrate:fresh --seed
   ```

## Backend Setup

1. Install dependencies (already done):
   ```bash
   composer install
   ```

2. Generate application key (already done):
   ```bash
   php artisan key:generate
   ```

3. Start Laravel server:
   ```bash
   php artisan serve
   ```
   The API will be available at http://localhost:8000

## Frontend Setup

1. Install dependencies (already done):
   ```bash
   cd react-clothes-shpopping
   npm install
   ```

2. Start React development server:
   ```bash
   npm run dev
   ```
   The frontend will be available at http://localhost:5173

## Default Admin Credentials

After running seeders:
- Email: admin@example.com
- Password: Admin@123

## API Endpoints

Base URL: http://localhost:8000/api

### Authentication
- POST /register
- POST /login
- POST /logout
- GET /user
- PUT /user
- POST /change-password

### Products
- GET /products
- GET /products/{id}
- POST /products (admin)
- PUT /products/{id} (admin)
- DELETE /products/{id} (admin)

### Categories
- GET /categories
- POST /categories (admin)
- PUT /categories/{id} (admin)
- DELETE /categories/{id} (admin)

### Brands
- GET /brands
- POST /brands (admin)
- PUT /brands/{id} (admin)
- DELETE /brands/{id} (admin)

### Cart
- GET /cart
- POST /cart
- PUT /cart/{id}
- DELETE /cart/{id}

### Orders
- GET /orders
- POST /orders
- GET /orders/{id}
- POST /orders/{id}/cancel
- PUT /orders/{id}/status (admin)

### Payments
- POST /payments
- GET /payments/{id}

### Reviews
- GET /reviews/products/{product}
- POST /reviews
- PUT /reviews/{id}
- DELETE /reviews/{id}

### Promotions
- GET /promotions
- GET /promotions/active
- POST /promotions (admin)
- PUT /promotions/{id} (admin)
- DELETE /promotions/{id} (admin)

### Coupons
- GET /coupons
- POST /coupons/validate
- POST /coupons (admin)
- PUT /coupons/{id} (admin)
- DELETE /coupons/{id} (admin)

### Inventory
- GET /inventory
- POST /inventory/adjust (admin)

### Reports
- GET /reports/dashboard (admin)
- GET /reports/sales (admin)
- GET /reports/export (admin)

### Users
- GET /users (admin)
- POST /users (admin)
- PUT /users/{id} (admin)
- DELETE /users/{id} (admin)
