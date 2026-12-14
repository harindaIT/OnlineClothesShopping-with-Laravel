<?php

namespace App\Services;

use App\Models\ProductVariant;
use App\Models\InventoryTransaction;

class InventoryService
{
    public function adjustStock($productVariantId, $quantity, $transactionType, $reference, $createdBy)
    {
        $variant = ProductVariant::findOrFail($productVariantId);

        $currentStock = $variant->stock_quantity;
        $newStock = $currentStock + $quantity;

        if ($newStock < 0) {
            throw new \Exception('Stock cannot be negative');
        }

        $variant->update(['stock_quantity' => $newStock]);

        InventoryTransaction::create([
            'product_variant_id' => $productVariantId,
            'transaction_type' => $transactionType,
            'quantity' => $quantity,
            'reference' => $reference,
            'created_by' => $createdBy,
        ]);

        return $variant;
    }

    public function getLowStockProducts($threshold = 10)
    {
        return ProductVariant::with('product')
            ->where('stock_quantity', '<=', $threshold)
            ->where('stock_quantity', '>', 0)
            ->get();
    }

    public function getOutOfStockProducts()
    {
        return ProductVariant::with('product')
            ->where('stock_quantity', '<=', 0)
            ->get();
    }

    public function getInventoryTransactions($filters = [])
    {
        $query = InventoryTransaction::with(['productVariant.product', 'createdBy']);

        if (isset($filters['product_variant_id'])) {
            $query->where('product_variant_id', $filters['product_variant_id']);
        }

        if (isset($filters['transaction_type'])) {
            $query->where('transaction_type', $filters['transaction_type']);
        }

        if (isset($filters['from_date'])) {
            $query->where('created_at', '>=', $filters['from_date']);
        }

        if (isset($filters['to_date'])) {
            $query->where('created_at', '<=', $filters['to_date']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('productVariant', function ($q) use ($search) {
                $q->where('sku', 'like', "%{$search}%")
                  ->orWhereHas('product', fn ($pq) => $pq->where('name', 'like', "%{$search}%"));
            });
        }

        return $query->latest()->get();
    }
}
