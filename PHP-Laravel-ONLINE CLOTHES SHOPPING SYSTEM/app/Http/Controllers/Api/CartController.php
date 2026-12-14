<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Services\CartService;
use Illuminate\Http\Request;

class CartController extends Controller
{
    protected $cartService;

    public function __construct(CartService $cartService)
    {
        $this->cartService = $cartService;
    }

    public function index(Request $request)
    {
        $cart = $this->cartService->getOrCreateCart($request->user()->id);
        $cart->load(['items.productVariant.product', 'items.productVariant.product.images']);
        return response()->json($cart);
    }

    public function store(CartItemRequest $request)
    {
        try {
            $cartItem = $this->cartService->addItem(
                $request->user()->id,
                $request->product_variant_id,
                $request->quantity
            );
            return response()->json($cartItem->load('productVariant.product'), 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function update(CartItemRequest $request, CartItem $cartItem)
    {
        try {
            $cartItem = $this->cartService->updateItem($cartItem->id, $request->quantity);
            return response()->json($cartItem->load('productVariant.product'));
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function destroy(CartItem $cartItem)
    {
        $this->cartService->removeItem($cartItem->id);
        return response()->json(['message' => 'Item removed from cart']);
    }
}
