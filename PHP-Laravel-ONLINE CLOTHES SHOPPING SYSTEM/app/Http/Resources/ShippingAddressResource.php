<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShippingAddressResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'recipient_name' => $this->recipient_name,
            'phone' => $this->phone,
            'district' => $this->district,
            'sector' => $this->sector,
            'address' => $this->address,
        ];
    }
}
