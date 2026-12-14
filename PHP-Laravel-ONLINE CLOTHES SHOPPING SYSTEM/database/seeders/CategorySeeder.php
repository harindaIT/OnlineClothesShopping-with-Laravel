<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Men\'s Clothing', 'description' => 'Clothing for men', 'status' => 'active'],
            ['name' => 'Women\'s Clothing', 'description' => 'Clothing for women', 'status' => 'active'],
            ['name' => 'Kids\' Clothing', 'description' => 'Clothing for kids', 'status' => 'active'],
            ['name' => 'Accessories', 'description' => 'Fashion accessories', 'status' => 'active'],
            ['name' => 'Footwear', 'description' => 'Shoes and sandals', 'status' => 'active'],
        ];

        foreach ($categories as $category) {
            \App\Models\Category::create($category);
        }
    }
}
