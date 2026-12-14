# Online Clothes Shopping & E-Commerce System

TVET practical project — ITLAW701 Advanced Web Technologies, RP Karongi College.

## Stack
- **Backend**: Laravel 10 (PHP 8.1), MySQL, Laravel Sanctum, Spatie Permission
- **Frontend**: React 19 + Vite + Material UI + Axios + Recharts + React Router

## Structure
```
PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM/   # Laravel backend
  app/Http/Controllers/Api/                   # REST controllers
  app/Services/                                # Cart, Order, Payment, Inventory, Report, Audit services
  app/Models/                                  # Eloquent models
  routes/api.php                               # All API routes (auth / admin / customer groups)
  database/seeders/                            # Sample data
react-clothes-shpopping/                       # React frontend
  src/pages/                                   # Customer pages
  src/pages/admin/                             # Admin pages (+ ExtraPages.jsx)
  src/layouts/                                 # CustomerLayout, AdminLayout
  src/services/api.js                          # All API endpoint wrappers
  src/contexts/                                # AuthContext, ThemeContext
  src/hooks/useCart.jsx                        # Cart state hook
```

## Run
```bash
# Backend (from PHP-Laravel-ONLINE CLOTHES SHOPPING SYSTEM/)
php artisan serve            # http://127.0.0.1:8000

# Frontend (from react-clothes-shpopping/)
npm run dev                  # http://localhost:5173 or :5174
```
Requires MySQL running in XAMPP. After .env/config changes:
`php artisan config:cache && php artisan route:cache`

## Credentials
- Admin: `admin@gmail.com` / `Admin@12345`
- Customers register at `/register` (customer role only; admins are DB-seeded)

## Key conventions
- Final prices/discounts/totals are calculated by Laravel only — never trust React.
- Product create/update uses `multipart/form-data`; update uses POST + `_method=PUT` spoofing.
- Variant fields must be sent as indexed FormData keys: `variants[0][size]`, etc.
- Optional filters in ProductController use `filled()` not `has()` (empty params crash `where`).
- Admin-only routes sit inside `middleware('role:admin')` in api.php.
- Email: Gmail SMTP configured in `.env` (verification + password reset mailables).

## Verify
```bash
cd react-clothes-shpopping && npx vite build   # must compile clean
curl http://127.0.0.1:8000/api/products        # backend smoke test
```
