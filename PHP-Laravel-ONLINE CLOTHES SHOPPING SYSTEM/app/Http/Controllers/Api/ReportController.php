<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\ReportService;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    protected $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function dashboard()
    {
        $stats = $this->reportService->getDashboardStats();
        $stats['recent_orders'] = \App\Models\Order::with(['user', 'items.productVariant.product'])
            ->latest()
            ->take(10)
            ->get();
        $stats['low_stock_products'] = $this->reportService->getLowStockProducts(10);
        $stats['top_selling_products'] = $this->reportService->getTopSellingProducts(10);
        $stats['revenue_by_category'] = $this->reportService->getRevenueByCategory();
        $stats['revenue_by_brand'] = $this->reportService->getRevenueByBrand();
        $stats['monthly_sales_trend'] = $this->reportService->getMonthlySalesTrend()->map(function ($m) {
            $m->month = date('M', mktime(0, 0, 0, $m->month, 1));
            $m->revenue = (float) $m->revenue;
            return $m;
        });
        $stats['customer_trends'] = $this->reportService->getCustomerPurchasingTrends(10);
        $stats['inventory_status'] = $this->reportService->getInventoryDistribution();
        $stats['recent_activities'] = \App\Models\AuditLog::with('user')->latest()->take(10)->get();
        $stats['sales_target'] = (float) (\App\Models\Setting::getValue('sales_target', 10000) ?? 10000);
        $stats['top_selling_products'] = $stats['top_selling_products']->map(fn ($p) => [
            'name' => $p->productVariant?->product?->name ?? 'Unknown',
            'quantity' => $p->total_sold,
        ]);

        return response()->json($stats);
    }

    public function sales(Request $request)
    {
        $filters = [
            'from_date' => $request->get('start_date'),
            'to_date' => $request->get('end_date'),
            'status' => $request->get('status'),
        ];

        $orders = $this->reportService->getSalesReport($filters);
        $topProducts = $this->reportService->getTopSellingProducts(10);

        return response()->json([
            'orders' => $orders,
            'top_products' => $topProducts->map(fn ($p) => [
                'name' => $p->productVariant?->product?->name ?? 'Unknown',
                'quantity' => $p->total_sold,
            ]),
            'monthly_sales' => $this->reportService->getMonthlySalesTrend()->map(function ($m) {
                $m->month = date('M', mktime(0, 0, 0, $m->month, 1));
                $m->revenue = (float) $m->revenue;
                return $m;
            }),
            'category_sales' => $this->reportService->getRevenueByCategory()->map(fn ($c) => [
                'name' => $c->name, 'revenue' => (float) $c->revenue,
            ]),
            'brand_performance' => $this->reportService->getRevenueByBrand()->map(fn ($b) => [
                'name' => $b->name, 'revenue' => (float) $b->revenue,
            ]),
            'payment_status' => $this->reportService->getPaymentStatusDistribution()->map(fn ($p) => [
                'name' => ucfirst($p->status), 'value' => $p->count, 'amount' => (float) $p->total,
            ]),
            'customer_types' => $this->reportService->getCustomerTypeDistribution(),
            'inventory_distribution' => $this->reportService->getInventoryDistribution(),
            'popular_variants' => $this->reportService->getPopularVariants(10)->map(fn ($v) => [
                'label' => "{$v->size} - {$v->color}",
                'total_sold' => $v->total_sold,
            ]),
            'top_customers' => $this->reportService->getCustomerPurchasingTrends(10),
        ]);
    }

    public function export(Request $request)
    {
        $filters = [
            'from_date' => $request->start_date,
            'to_date' => $request->end_date,
        ];

        $orders = $this->reportService->getSalesReport($filters);

        $csv = "Order Number,User,Date,Total,Status\n";
        foreach ($orders as $order) {
            $csv .= "{$order->order_number},{$order->user->name},{$order->created_at},{$order->total_amount},{$order->status}\n";
        }

        return response($csv)
            ->header('Content-Type', 'text/csv')
            ->header('Content-Disposition', 'attachment; filename="sales_report.csv"');
    }
}
