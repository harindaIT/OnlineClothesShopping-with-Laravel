<?php

namespace App\Services;

use App\Models\User;
use App\Models\Product;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductVariant;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Refund;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public function getDashboardStats()
    {
        return [
            'total_customers' => User::whereHas('roles', function ($query) {
                $query->where('name', 'customer');
            })->count(),
            'total_products' => Product::count(),
            'total_orders' => Order::count(),
            'total_successful_sales' => Order::where('status', 'delivered')->count(),
            'total_revenue' => Order::where('status', 'delivered')->sum('total_amount')
                - Refund::whereIn('status', ['approved', 'processed'])->sum('amount'),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'out_of_stock_products' => ProductVariant::where('stock_quantity', '<=', 0)->count(),
            'low_stock_products' => ProductVariant::where('stock_quantity', '<=', 10)
                ->where('stock_quantity', '>', 0)->count(),
            'revenue_by_category' => $this->getRevenueByCategory()->map(fn ($r) => [
                'name' => $r->name,
                'revenue' => (float) $r->revenue,
            ]),
            'monthly_sales_trend' => Order::where('status', 'delivered')
                ->select(DB::raw("DATE_FORMAT(created_at, '%Y-%m') as month"), DB::raw('SUM(total_amount) as revenue'), DB::raw('COUNT(*) as orders'))
                ->groupBy('month')
                ->orderBy('month')
                ->get()
                ->map(fn ($r) => ['month' => $r->month, 'revenue' => (float) $r->revenue, 'orders' => (int) $r->orders]),
        ];
    }

    public function getSalesReport($filters = [])
    {
        $query = Order::with(['items.productVariant.product', 'user']);

        if (isset($filters['from_date'])) {
            $query->where('created_at', '>=', $filters['from_date']);
        }

        if (isset($filters['to_date'])) {
            $query->where('created_at', '<=', $filters['to_date']);
        }

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        return $query->latest()->get();
    }

    public function getTopSellingProducts($limit = 10)
    {
        return OrderItem::select('product_variant_id', DB::raw('SUM(quantity) as total_sold'))
            ->with('productVariant.product')
            ->groupBy('product_variant_id')
            ->orderByDesc('total_sold')
            ->limit($limit)
            ->get();
    }

    public function getRevenueByCategory()
    {
        return OrderItem::select('categories.name', DB::raw('SUM(order_items.subtotal) as revenue'))
            ->join('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->join('products', 'product_variants.product_id', '=', 'products.id')
            ->join('categories', 'products.category_id', '=', 'categories.id')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'delivered')
            ->groupBy('categories.id', 'categories.name')
            ->get();
    }

    public function getRevenueByBrand()
    {
        return OrderItem::select('brands.name', DB::raw('SUM(order_items.subtotal) as revenue'))
            ->join('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->join('products', 'product_variants.product_id', '=', 'products.id')
            ->join('brands', 'products.brand_id', '=', 'brands.id')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', 'delivered')
            ->groupBy('brands.id', 'brands.name')
            ->get();
    }

    public function getMonthlySalesTrend($year = null)
    {
        $year = $year ?? date('Y');

        return Order::select(
            DB::raw('MONTH(created_at) as month'),
            DB::raw('SUM(total_amount) as revenue'),
            DB::raw('COUNT(*) as order_count')
        )
            ->whereYear('created_at', $year)
            ->where('status', 'delivered')
            ->groupBy(DB::raw('MONTH(created_at)'))
            ->orderBy('month')
            ->get();
    }

    public function getCustomerPurchasingTrends($limit = 10)
    {
        return User::select('users.id', 'users.name', 'users.email', DB::raw('COUNT(orders.id) as order_count'), DB::raw('SUM(orders.total_amount) as total_spent'))
            ->join('orders', 'users.id', '=', 'orders.user_id')
            ->whereHas('roles', function ($query) {
                $query->where('name', 'customer');
            })
            ->groupBy('users.id', 'users.name', 'users.email')
            ->orderByDesc('total_spent')
            ->limit($limit)
            ->get();
    }

    public function getPaymentStatusDistribution()
    {
        return \App\Models\Payment::select('status', DB::raw('COUNT(*) as count'), DB::raw('SUM(amount) as total'))
            ->groupBy('status')
            ->get();
    }

    public function getCustomerTypeDistribution()
    {
        $orderCounts = Order::select('user_id', DB::raw('COUNT(*) as order_count'))
            ->where('status', '!=', 'canceled')
            ->groupBy('user_id')
            ->pluck('order_count', 'user_id');

        $customerIds = User::role('customer')->pluck('id');
        $new = 0; $repeat = 0; $inactive = 0;
        foreach ($customerIds as $id) {
            $count = $orderCounts[$id] ?? 0;
            if ($count === 0) $inactive++;
            elseif ($count === 1) $new++;
            else $repeat++;
        }
        return [
            ['name' => 'New (1 order)', 'value' => $new],
            ['name' => 'Repeat (2+)', 'value' => $repeat],
            ['name' => 'No orders', 'value' => $inactive],
        ];
    }

    public function getInventoryDistribution()
    {
        $variants = ProductVariant::select('stock_quantity')->get();
        $in = $variants->where('stock_quantity', '>', 10)->count();
        $low = $variants->where('stock_quantity', '>', 0)->where('stock_quantity', '<=', 10)->count();
        $out = $variants->where('stock_quantity', '<=', 0)->count();
        return [
            ['name' => 'In Stock', 'value' => $in],
            ['name' => 'Low Stock', 'value' => $low],
            ['name' => 'Out of Stock', 'value' => $out],
        ];
    }

    public function getPopularVariants($limit = 10)
    {
        return OrderItem::select('product_variants.size', 'product_variants.color', DB::raw('SUM(order_items.quantity) as total_sold'))
            ->join('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', '!=', 'canceled')
            ->groupBy('product_variants.size', 'product_variants.color')
            ->orderByDesc('total_sold')
            ->limit($limit)
            ->get();
    }

    public function getLowStockProducts($limit = 10, $threshold = 10)
    {
        return ProductVariant::with('product')
            ->where('stock_quantity', '<=', $threshold)
            ->orderBy('stock_quantity')
            ->limit($limit)
            ->get();
    }
}
