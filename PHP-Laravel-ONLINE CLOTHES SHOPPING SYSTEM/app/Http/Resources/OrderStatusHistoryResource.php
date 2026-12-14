<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderStatusHistoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_id' => $this->order_id,
            'status' => $this->status,
            'changed_by' => $this->changed_by,
            'changed_at' => $this->changed_at,
            'notes' => $this->notes,
            'changed_by_user' => $this->whenLoaded('changedByUser', fn() => new UserResource($this->changedByUser)),
        ];
    }
}
