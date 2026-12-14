<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CartItemRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'product_variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($this->product_variant_id) {
                $variant = \App\Models\ProductVariant::find($this->product_variant_id);
                if ($variant && $variant->stock_quantity < $this->quantity) {
                    $validator->errors()->add('quantity', "Only {$variant->stock_quantity} units available for {$variant->product->name} ({$variant->size} - {$variant->color})");
                }
            }
        });
    }
}
