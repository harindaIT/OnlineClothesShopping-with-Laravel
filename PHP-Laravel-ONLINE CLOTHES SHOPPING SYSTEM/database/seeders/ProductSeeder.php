<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $category = \App\Models\Category::first();
        $brand = \App\Models\Brand::first();

        if (!$category || !$brand) {
            $this->command->warn('Please run CategorySeeder and BrandSeeder first');
            return;
        }

        $products = [
            [
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'name' => 'Classic T-Shirt',
                'description' => 'Comfortable cotton t-shirt',
                'price' => 15000,
                'discount' => 0,
                'status' => 'available',
                'is_featured' => true,
                'is_new_arrival' => true,
            ],
            [
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'name' => 'Denim Jeans',
                'description' => 'Stylish denim jeans',
                'price' => 35000,
                'discount' => 10,
                'status' => 'available',
                'is_featured' => false,
                'is_new_arrival' => true,
            ],
            [
                'category_id' => $category->id,
                'brand_id' => $brand->id,
                'name' => 'Sport Jacket',
                'description' => 'Lightweight sport jacket',
                'price' => 45000,
                'discount' => 0,
                'status' => 'available',
                'is_featured' => true,
                'is_new_arrival' => false,
            ],
        ];

        foreach ($products as $productData) {
            $product = \App\Models\Product::create($productData);

            \App\Models\ProductVariant::create([
                'product_id' => $product->id,
                'size' => 'M',
                'color' => 'Black',
                'sku' => 'SKU-' . $product->id . '-M-BLK',
                'stock_quantity' => 50,
            ]);

            \App\Models\ProductVariant::create([
                'product_id' => $product->id,
                'size' => 'L',
                'color' => 'Black',
                'sku' => 'SKU-' . $product->id . '-L-BLK',
                'stock_quantity' => 30,
            ]);
        }
    }
}
