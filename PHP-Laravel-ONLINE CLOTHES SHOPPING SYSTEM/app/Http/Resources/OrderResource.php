<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'order_number' => $this->order_number,
            'subtotal' => (float) $this->subtotal,
            'discount' => (float) $this->discount,
            'delivery_fee' => (float) $this->delivery_fee,
            'total_amount' => (float) $this->total_amount,
            'status' => $this->status,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'items' => $this->whenLoaded('items', fn() => OrderItemResource::collection($this->items)),
            'payment' => $this->whenLoaded('payment', fn() => new PaymentResource($this->payment)),
            'shipping_address' => $this->whenLoaded('shippingAddress', fn() => new ShippingAddressResource($this->shippingAddress)),
            'status_histories' => $this->whenLoaded('statusHistories', fn() => OrderStatusHistoryResource::collection($this->statusHistories)),
        ];
    }
}
