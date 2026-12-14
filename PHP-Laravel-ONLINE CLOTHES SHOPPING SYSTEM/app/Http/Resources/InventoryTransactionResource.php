<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryTransactionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_variant_id' => $this->product_variant_id,
            'transaction_type' => $this->transaction_type,
            'quantity' => $this->quantity,
            'reference' => $this->reference,
            'created_by' => $this->created_by,
            'created_at' => $this->created_at,
            'product_variant' => $this->whenLoaded('productVariant', fn() => new ProductVariantResource($this->productVariant)),
        ];
    }
}
