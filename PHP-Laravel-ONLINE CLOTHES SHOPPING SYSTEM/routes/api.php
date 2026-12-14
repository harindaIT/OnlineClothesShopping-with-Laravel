<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\BrandController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AddressController;
use App\Http\Controllers\Api\DeliveryController;
use App\Http\Controllers\Api\RefundController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::get('/verify-email/{id}/{hash}', [AuthController::class, 'verifyEmail']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    Route::get('promotions/active', [PromotionController::class, 'active']);

    Route::middleware('role:admin')->group(function () {
        Route::apiResource('users', UserController::class);
        Route::apiResource('categories', CategoryController::class);
        Route::apiResource('brands', BrandController::class);
        Route::apiResource('products', ProductController::class);
        Route::delete('product-variants/{variant}', [ProductController::class, 'destroyVariant']);
        Route::apiResource('promotions', PromotionController::class);
        Route::apiResource('coupons', CouponController::class);
        Route::get('inventory', [InventoryController::class, 'index']);
        Route::delete('inventory/{inventory}', [InventoryController::class, 'destroy']);
        Route::get('security/suspicious-activities', [\App\Http\Controllers\Api\SecurityController::class, 'suspiciousActivities']);
        Route::post('security/suspicious-activities/{activity}/resolve', [\App\Http\Controllers\Api\SecurityController::class, 'resolveActivity']);
        Route::delete('security/suspicious-activities/{activity}', [\App\Http\Controllers\Api\SecurityController::class, 'destroyActivity']);
        Route::post('security/users/{user}/block', [\App\Http\Controllers\Api\SecurityController::class, 'blockUser']);
        Route::post('security/users/{user}/unblock', [\App\Http\Controllers\Api\SecurityController::class, 'unblockUser']);
        Route::get('settings', [\App\Http\Controllers\Api\SettingController::class, 'index']);
        Route::post('settings', [\App\Http\Controllers\Api\SettingController::class, 'update']);
        Route::post('inventory/adjust', [InventoryController::class, 'adjust']);
        Route::get('reports/dashboard', [ReportController::class, 'dashboard']);
        Route::get('reports/sales', [ReportController::class, 'sales']);
        Route::get('reports/export', [ReportController::class, 'export']);
    });

    Route::get('categories', [CategoryController::class, 'index']);
    Route::get('brands', [BrandController::class, 'index']);
    Route::get('products', [ProductController::class, 'index']);
    Route::get('products/{product}', [ProductController::class, 'show']);
    
    Route::prefix('cart')->group(function () {
        Route::get('/', [CartController::class, 'index']);
        Route::post('/', [CartController::class, 'store']);
        Route::put('/{cartItem}', [CartController::class, 'update']);
        Route::delete('/{cartItem}', [CartController::class, 'destroy']);
    });

    Route::prefix('orders')->group(function () {
        Route::get('/', [OrderController::class, 'index']);
        Route::post('/', [OrderController::class, 'store']);
        Route::get('/{order}', [OrderController::class, 'show']);
        Route::delete('/{order}', [OrderController::class, 'destroy']);
        Route::post('/{order}/cancel', [OrderController::class, 'cancel']);
    });

    Route::middleware('role:admin')->group(function () {
        Route::get('reviews/all', [ReviewController::class, 'all']);
        Route::prefix('orders')->group(function () {
            Route::put('/{order}/status', [OrderController::class, 'updateStatus']);
        });
        Route::apiResource('deliveries', DeliveryController::class);
        Route::get('payments/all', [PaymentController::class, 'all']);
        Route::apiResource('refunds', RefundController::class)->only(['index', 'store', 'update', 'destroy']);
        Route::delete('payments/{payment}', [PaymentController::class, 'destroy']);
    });

    Route::prefix('payments')->group(function () {
        Route::post('/', [PaymentController::class, 'process']);
        Route::get('/reference/{reference}', [PaymentController::class, 'byReference']);
        Route::get('/{payment}', [PaymentController::class, 'show']);
    });

    Route::prefix('reviews')->group(function () {
        Route::get('products/{product}', [ReviewController::class, 'productReviews']);
        Route::get('user', [ReviewController::class, 'userReviews']);
        Route::post('/', [ReviewController::class, 'store']);
        Route::put('/{review}', [ReviewController::class, 'update']);
        Route::delete('/{review}', [ReviewController::class, 'destroy']);
    });

    Route::post('coupons/validate', [CouponController::class, 'validateCoupon']);

    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread', [NotificationController::class, 'unread']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('/{id}/mark-read', [NotificationController::class, 'markAsRead']);
        Route::post('/mark-all-read', [NotificationController::class, 'markAllAsRead']);
        Route::delete('/clear-all', [NotificationController::class, 'clearAll']);
        Route::delete('/{id}', [NotificationController::class, 'destroy']);
    });

    Route::prefix('addresses')->group(function () {
        Route::get('/', [AddressController::class, 'index']);
        Route::post('/', [AddressController::class, 'store']);
        Route::get('/{address}', [AddressController::class, 'show']);
        Route::put('/{address}', [AddressController::class, 'update']);
        Route::delete('/{address}', [AddressController::class, 'destroy']);
    });
});
