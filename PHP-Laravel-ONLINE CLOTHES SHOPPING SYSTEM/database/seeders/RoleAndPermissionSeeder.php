<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'view products',
            'create products',
            'edit products',
            'delete products',
            'view categories',
            'create categories',
            'edit categories',
            'delete categories',
            'view brands',
            'create brands',
            'edit brands',
            'delete brands',
            'view orders',
            'create orders',
            'edit orders',
            'delete orders',
            'view users',
            'create users',
            'edit users',
            'delete users',
            'view payments',
            'create payments',
            'edit payments',
            'delete payments',
            'view promotions',
            'create promotions',
            'edit promotions',
            'delete promotions',
            'view coupons',
            'create coupons',
            'edit coupons',
            'delete coupons',
            'view inventory',
            'manage inventory',
            'view reports',
            'view reviews',
            'moderate reviews',
            'view audit logs',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $customerRole = Role::firstOrCreate(['name' => 'customer']);

        $adminRole->givePermissionTo(Permission::all());

        $customerRole->givePermissionTo([
            'view products',
            'view orders',
            'create orders',
            'view reviews',
        ]);
    }
}
