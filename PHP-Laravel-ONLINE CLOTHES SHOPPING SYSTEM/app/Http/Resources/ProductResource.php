<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'brand_id' => $this->brand_id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => (float) $this->price,
            'discount' => (float) $this->discount,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'is_new_arrival' => $this->is_new_arrival,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
            'category' => $this->whenLoaded('category', fn() => new CategoryResource($this->category)),
            'brand' => $this->whenLoaded('brand', fn() => new BrandResource($this->brand)),
            'images' => $this->whenLoaded('images', fn() => ProductImageResource::collection($this->images)),
            'variants' => $this->whenLoaded('variants', fn() => ProductVariantResource::collection($this->variants)),
            'reviews' => $this->whenLoaded('reviews', fn() => ReviewResource::collection($this->reviews)),
            'average_rating' => $this->whenLoaded('reviews', fn() => $this->reviews->avg('rating') ?? 0),
        ];
    }
}
