<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\InventoryTransaction;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Models\Cart;
use App\Notifications\OrderStatusNotification;
use Illuminate\Support\Facades\DB;

class OrderService
{
    public function createOrder($userId, $shippingAddressId, $couponCode = null)
    {
        return DB::transaction(function () use ($userId, $shippingAddressId, $couponCode) {
            $cart = Cart::with('items.productVariant.product')
                ->where('user_id', $userId)
                ->orderByDesc('id')
                ->get()
                ->first(function ($c) { return $c->items->isNotEmpty(); })
                ?? Cart::with('items.productVariant.product')->where('user_id', $userId)->latest()->first();

            if (!$cart || $cart->items->isEmpty()) {
                throw new \Exception('Cart is empty');
            }

            $subtotal = 0;
            foreach ($cart->items as $item) {
                $subtotal += $item->quantity * $item->productVariant->product->price;
            }

            $discount = 0;
            $coupon = null;

            if ($couponCode) {
                $coupon = Coupon::where('code', $couponCode)->first();
                if ($coupon && $coupon->isValid()) {
                    if ($coupon->discount_type === 'percentage') {
                        $discount = ($subtotal * $coupon->discount_value) / 100;
                    } else {
                        $discount = $coupon->discount_value;
                    }
                    $coupon->increment('used_count');
                }
            }

            $deliveryFee = 5;
            $totalAmount = $subtotal - $discount + $deliveryFee;

            $order = Order::create([
                'user_id' => $userId,
                'order_number' => 'ORD-' . time() . '-' . $userId,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'delivery_fee' => $deliveryFee,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'shipping_address_id' => $shippingAddressId,
            ]);

            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_variant_id' => $item->product_variant_id,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->productVariant->product->price,
                    'subtotal' => $item->quantity * $item->productVariant->product->price,
                ]);

                $variant = $item->productVariant;
                if ($variant->stock_quantity < $item->quantity) {
                    throw new \Exception("Insufficient stock for {$variant->product->name} ({$variant->size} - {$variant->color}). Available: {$variant->stock_quantity}");
                }
                $variant->decrement('stock_quantity', $item->quantity);

                InventoryTransaction::create([
                    'product_variant_id' => $variant->id,
                    'transaction_type' => 'sale',
                    'quantity' => -$item->quantity,
                    'reference' => $order->order_number,
                    'created_by' => $userId,
                ]);
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'pending',
                'changed_by' => $userId,
                'changed_at' => now(),
            ]);

            if ($coupon) {
                CouponUsage::create([
                    'coupon_id' => $coupon->id,
                    'user_id' => $userId,
                    'order_id' => $order->id,
                    'discount_amount' => $discount,
                ]);
            }

            $cart->items()->delete();

            return $order;
        });
    }

    public function updateOrderStatus($orderId, $status, $changedBy)
    {
        $order = Order::findOrFail($orderId);

        $order->update(['status' => $status]);

        OrderStatusHistory::create([
            'order_id' => $order->id,
            'status' => $status,
            'changed_by' => $changedBy,
            'changed_at' => now(),
        ]);

        $order->user->notify(new OrderStatusNotification($order, $status));

        return $order;
    }

    public function cancelOrder($orderId, $userId)
    {
        return DB::transaction(function () use ($orderId, $userId) {
            $order = Order::with('items.productVariant')->findOrFail($orderId);

            if ($order->status !== 'pending') {
                throw new \Exception('Order cannot be cancelled');
            }

            $order->update(['status' => 'canceled']);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'canceled',
                'changed_by' => $userId,
                'changed_at' => now(),
                'notes' => 'Order cancelled',
            ]);

            foreach ($order->items as $item) {
                $variant = $item->productVariant;
                $variant->increment('stock_quantity', $item->quantity);

                InventoryTransaction::create([
                    'product_variant_id' => $variant->id,
                    'transaction_type' => 'return',
                    'quantity' => $item->quantity,
                    'reference' => $order->order_number,
                    'created_by' => $userId,
                ]);
            }

            return $order;
        });
    }
}
