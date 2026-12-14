<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ProductVariant;
use App\Services\InventoryService;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    protected $inventoryService;

    public function __construct(InventoryService $inventoryService)
    {
        $this->inventoryService = $inventoryService;
    }

    public function index(Request $request)
    {
        if ($request->has('low_stock')) {
            $lowStock = $this->inventoryService->getLowStockProducts($request->low_stock);
            return response()->json($lowStock);
        }

        if ($request->has('out_of_stock')) {
            $outOfStock = $this->inventoryService->getOutOfStockProducts();
            return response()->json($outOfStock);
        }

        $filters = [];

        if ($request->has('product_variant_id')) {
            $filters['product_variant_id'] = $request->product_variant_id;
        }

        if ($request->has('transaction_type')) {
            $filters['transaction_type'] = $request->transaction_type;
        }

        if ($request->has('from_date')) {
            $filters['from_date'] = $request->from_date;
        }

        if ($request->has('to_date')) {
            $filters['to_date'] = $request->to_date;
        }

        if ($request->filled('search')) {
            $filters['search'] = $request->search;
        }

        $transactions = $this->inventoryService->getInventoryTransactions($filters);
        return response()->json($transactions);
    }

    public function destroy(\App\Models\InventoryTransaction $inventory)
    {
        $inventory->delete();
        return response()->json(['message' => 'Stock movement deleted successfully']);
    }

    public function adjust(Request $request)
    {
        $request->validate([
            'product_variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|integer',
            'transaction_type' => 'required|in:addition,adjustment,return',
            'notes' => 'nullable|string',
        ]);

        try {
            $variant = $this->inventoryService->adjustStock(
                $request->product_variant_id,
                $request->quantity,
                $request->transaction_type,
                $request->notes ?? 'Manual adjustment',
                auth()->id()
            );

            return response()->json([
                'message' => 'Inventory adjusted successfully',
                'variant' => $variant->load('product'),
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }
}
