<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;

class CartService
{
    public function getOrCreateCart($userId)
    {
        return Cart::firstOrCreate(['user_id' => $userId]);
    }

    public function addItem($userId, $productVariantId, $quantity)
    {
        $variant = ProductVariant::findOrFail($productVariantId);

        if ($variant->stock_quantity < $quantity) {
            throw new \Exception('Insufficient stock');
        }

        $cart = $this->getOrCreateCart($userId);

        $existingItem = $cart->items()
            ->where('product_variant_id', $productVariantId)
            ->first();

        if ($existingItem) {
            $newQuantity = $existingItem->quantity + $quantity;
            if ($variant->stock_quantity < $newQuantity) {
                throw new \Exception('Insufficient stock for requested quantity');
            }
            $existingItem->update(['quantity' => $newQuantity]);
            return $existingItem;
        }

        return CartItem::create([
            'cart_id' => $cart->id,
            'product_variant_id' => $productVariantId,
            'quantity' => $quantity,
        ]);
    }

    public function updateItem($cartItemId, $quantity)
    {
        $item = CartItem::with('productVariant')->findOrFail($cartItemId);

        if ($item->productVariant->stock_quantity < $quantity) {
            throw new \Exception('Insufficient stock');
        }

        $item->update(['quantity' => $quantity]);
        return $item;
    }

    public function removeItem($cartItemId)
    {
        $item = CartItem::findOrFail($cartItemId);
        $item->delete();
        return true;
    }

    public function calculateCartTotal($cart)
    {
        $subtotal = 0;
        foreach ($cart->items as $item) {
            $subtotal += $item->quantity * $item->productVariant->product->price;
        }
        return $subtotal;
    }
}
