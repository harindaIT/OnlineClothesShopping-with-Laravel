<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $brands = [
            ['name' => 'Nike', 'description' => 'Sports and casual wear', 'status' => 'active'],
            ['name' => 'Adidas', 'description' => 'Sports brand', 'status' => 'active'],
            ['name' => 'Zara', 'description' => 'Fashion brand', 'status' => 'active'],
            ['name' => 'H&M', 'description' => 'Affordable fashion', 'status' => 'active'],
            ['name' => 'Gucci', 'description' => 'Luxury brand', 'status' => 'active'],
        ];

        foreach ($brands as $brand) {
            \App\Models\Brand::create($brand);
        }
    }
}
