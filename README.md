# Online Clothes Shopping System

A comprehensive e-commerce platform built with Laravel (PHP) for the backend and React.js for the frontend.

## Tech Stack

### Backend
- **Framework**: Laravel 10.x
- **Language**: PHP 8.1+
- **Database**: MySQL
- **Authentication**: Laravel Sanctum
- **Authorization**: Spatie Laravel Permission
- **API**: RESTful

### Frontend
- **Framework**: React 19
- **UI Library**: Material UI (MUI)
- **Charts**: Recharts
- **HTTP Client**: Axios
- **Routing**: React Router v7
- **State Management**: React Context API

## Features

### Customer Features
- User registration and authentication
- Product browsing with search and filters
- Shopping cart management
- Order placement and tracking
- Payment processing (simulated)
- Product reviews and ratings
- Profile management
- Dark/Light mode theme switching

### Admin Features
- Dashboard with analytics and charts
- Product management (CRUD)
- Category and brand management
- Order management and status updates
- User management
- Promotion and coupon management
- Inventory management
- Sales reports and analytics
- Audit logs

## Project Structure

```
EXAMIN-PROJECT-Laravel-PHP/
├── PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM/     # Laravel Backend
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/                    # API Controllers
│   │   │   ├── Requests/                           # Form Requests
│   │   │   ├── Resources/                          # API Resources
│   │   │   └── Middleware/                         # Custom Middleware
│   │   ├── Models/                                 # Eloquent Models
│   │   ├── Policies/                               # Authorization Policies
│   │   ├── Services/                               # Business Logic Services
│   │   └── Providers/                              # Service Providers
│   ├── database/
│   │   ├── migrations/                             # Database Migrations
│   │   └── seeders/                                # Database Seeders
│   ├── routes/
│   │   └── api.php                                 # API Routes
│   └── public/                                     # Public Files
│
└── react-clothes-shpopping/                         # React Frontend
    ├── src/
    │   ├── contexts/                               # React Contexts
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── hooks/                                  # Custom Hooks
    │   │   └── useCart.jsx
    │   ├── layouts/                                # Layout Components
    │   │   ├── CustomerLayout.jsx
    │   │   └── AdminLayout.jsx
    │   ├── pages/                                  # Page Components
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Home.jsx
    │   │   ├── Products.jsx
    │   │   ├── ProductDetail.jsx
    │   │   ├── Cart.jsx
    │   │   ├── Checkout.jsx
    │   │   ├── Orders.jsx
    │   │   ├── Profile.jsx
    │   │   └── admin/
    │   │       └── Dashboard.jsx
    │   ├── services/                               # API Services
    │   │   └── api.js
    │   ├── utils/                                  # Utility Functions
    │   │   └── toast.jsx
    │   └── App.jsx                                 # Main App Component
    └── package.json
```

## Installation & Setup

### Prerequisites
- PHP 8.1 or higher
- Composer
- Node.js 18 or higher
- npm or yarn
- MySQL
- XAMPP/WAMP (for Windows)

### Backend Setup

1. **Navigate to the Laravel project directory:**
   ```bash
   cd "PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM"
   ```

2. **Install dependencies:**
   ```bash
   composer install
   ```

3. **Configure environment:**
   - Copy `.env.example` to `.env`
   - Update database credentials in `.env`:
     ```
     DB_DATABASE=clothes_shop
     DB_USERNAME=root
     DB_PASSWORD=your_password
     ```

4. **Generate application key:**
   ```bash
   php artisan key:generate
   ```

5. **Create database:**
   - Create a MySQL database named `clothes_shop`
   - Or update the database name in `.env`

6. **Run migrations and seeders:**
   ```bash
   php artisan migrate:fresh --seed
   ```

7. **Start Laravel server:**
   ```bash
   php artisan serve
   ```
   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to the React project directory:**
   ```bash
   cd react-clothes-shpopping
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start React development server:**
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173`

## Default Credentials

After running seeders, you can use these credentials:

### Admin Account
- **Email**: admin@example.com
- **Password**: Admin@123

### Customer Account
You can register a new customer account through the registration page.

## API Documentation

### Authentication Endpoints
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `GET /api/user` - Get current user
- `PUT /api/user` - Update profile
- `POST /api/change-password` - Change password

### Product Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/{id}` - Update product (admin)
- `DELETE /api/products/{id}` - Delete product (admin)

### Category Endpoints
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/{id}` - Update category (admin)
- `DELETE /api/categories/{id}` - Delete category (admin)

### Brand Endpoints
- `GET /api/brands` - Get all brands
- `POST /api/brands` - Create brand (admin)
- `PUT /api/brands/{id}` - Update brand (admin)
- `DELETE /api/brands/{id}` - Delete brand (admin)

### Cart Endpoints
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/{id}` - Update cart item
- `DELETE /api/cart/{id}` - Remove item from cart

### Order Endpoints
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders/{id}` - Get single order
- `POST /api/orders/{id}/cancel` - Cancel order
- `PUT /api/orders/{id}/status` - Update order status (admin)

### Payment Endpoints
- `POST /api/payments` - Process payment
- `GET /api/payments/{id}` - Get payment details

### Review Endpoints
- `GET /api/reviews/products/{product}` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/{id}` - Update review
- `DELETE /api/reviews/{id}` - Delete review

### Promotion Endpoints
- `GET /api/promotions` - Get all promotions
- `GET /api/promotions/active` - Get active promotions
- `POST /api/promotions` - Create promotion (admin)
- `PUT /api/promotions/{id}` - Update promotion (admin)
- `DELETE /api/promotions/{id}` - Delete promotion (admin)

### Coupon Endpoints
- `GET /api/coupons` - Get all coupons
- `POST /api/coupons/validate` - Validate coupon
- `POST /api/coupons` - Create coupon (admin)
- `PUT /api/coupons/{id}` - Update coupon (admin)
- `DELETE /api/coupons/{id}` - Delete coupon (admin)

### Inventory Endpoints
- `GET /api/inventory` - Get inventory
- `POST /api/inventory/adjust` - Adjust inventory (admin)

### Report Endpoints
- `GET /api/reports/dashboard` - Get dashboard stats (admin)
- `GET /api/reports/sales` - Get sales report (admin)
- `GET /api/reports/export` - Export report (admin)

### User Endpoints
- `GET /api/users` - Get all users (admin)
- `POST /api/users` - Create user (admin)
- `PUT /api/users/{id}` - Update user (admin)
- `DELETE /api/users/{id}` - Delete user (admin)

## Database Schema

The system uses the following main tables:
- `users` - User accounts
- `roles` - User roles (admin, customer)
- `permissions` - System permissions
- `categories` - Product categories
- `brands` - Product brands
- `products` - Product information
- `product_images` - Product images
- `product_variants` - Product sizes, colors, and stock
- `carts` - Shopping carts
- `cart_items` - Cart items
- `orders` - Customer orders
- `order_items` - Order items
- `payments` - Payment transactions
- `shipping_addresses` - Shipping addresses
- `order_status_histories` - Order status changes
- `reviews` - Product reviews
- `promotions` - Promotional campaigns
- `coupons` - Coupon codes
- `coupon_usages` - Coupon usage tracking
- `inventory_transactions` - Stock movements
- `audit_logs` - Administrative activity logs
- `suspicious_activities` - Suspicious activity tracking
- `refunds` - Refund information

## Validation Rules

### User Registration
- **Name**: Required, minimum 3 characters
- **Email**: Required, valid email format, unique
- **Phone**: Required, 10-12 digits
- **Password**: Minimum 8 characters, at least one uppercase, one number, one special character

### Product
- **Name**: Required, minimum 3 characters
- **Price**: Required, numeric, greater than zero
- **Discount**: Numeric, between 0 and 100
- **Stock**: Required, integer, cannot be negative
- **Images**: JPEG or PNG, maximum 2MB per image

## Security Features

- Laravel Sanctum for API authentication
- Role-Based Access Control (RBAC)
- CSRF protection
- SQL injection prevention
- XSS protection
- File upload validation
- Rate limiting on sensitive endpoints
- Audit logging for administrative actions

## Testing

### Backend Testing
```bash
cd "PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM"
php artisan test
```

### Frontend Testing
The frontend can be tested manually by:
1. Starting both servers
2. Opening the frontend in a browser
3. Testing user flows (registration, login, shopping, checkout)

## Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **CORS Errors**
   - Check CORS configuration in `config/cors.php`
   - Ensure frontend URL is allowed

3. **Image Upload Issues**
   - Ensure `storage/app/public` directory is writable
   - Run `php artisan storage:link`
   - Check file size limits in PHP configuration

4. **API Authentication Issues**
   - Verify Sanctum is configured correctly
   - Check token is being sent in headers
   - Ensure user is authenticated

## Future Enhancements

- Real payment gateway integration
- Email notifications for orders
- Real-time order tracking
- Advanced search with filters
- Product comparison feature
- Wishlist functionality
- Multi-language support
- Mobile app version

## License

This project is for educational purposes.

## Author

Developed as a practical assessment for ITLAW701 – Advanced Web Technologies
