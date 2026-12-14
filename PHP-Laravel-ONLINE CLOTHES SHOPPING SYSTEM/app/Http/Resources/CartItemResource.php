<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'cart_id' => $this->cart_id,
            'product_variant_id' => $this->product_variant_id,
            'quantity' => $this->quantity,
            'product_variant' => $this->whenLoaded('productVariant', fn() => new ProductVariantResource($this->productVariant)),
            'subtotal' => $this->whenLoaded('productVariant', fn() => $this->quantity * $this->productVariant->product->price),
        ];
    }
}
