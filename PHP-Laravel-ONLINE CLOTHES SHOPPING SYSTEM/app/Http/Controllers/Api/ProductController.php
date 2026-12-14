<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductRequest;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Services\AuditLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['category', 'brand', 'images', 'variants']);

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->category_id);
        }
        if ($request->filled('brand_id')) {
            $query->where('brand_id', $request->brand_id);
        }
        if ($request->filled('featured')) {
            $query->where('is_featured', true);
        }
        if ($request->filled('new_arrivals')) {
            $query->where('is_new_arrival', true);
        }
        if ($request->filled('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }
        if ($request->filled('size')) {
            $query->whereHas('variants', function($q) use ($request) {
                $q->where('size', $request->size);
            });
        }
        if ($request->filled('color')) {
            $query->whereHas('variants', function($q) use ($request) {
                $q->where('color', $request->color);
            });
        }
        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        // Apply sorting
        if ($request->has('sort')) {
            switch ($request->sort) {
                case 'price_low':
                    $query->orderBy('price', 'asc');
                    break;
                case 'price_high':
                    $query->orderBy('price', 'desc');
                    break;
                case 'popular':
                    $query->withCount('reviews')->orderBy('reviews_count', 'desc');
                    break;
                case 'newest':
                default:
                    $query->latest();
                    break;
            }
        } else {
            $query->latest();
        }

        $products = $query->where('status', 'available')->get();

        $products->each(function ($product) {
            $product->images->each(function ($image) {
                $image->image_url = url('storage/' . $image->image_path);
            });
        });

        return response()->json($products);
    }

    public function store(ProductRequest $request)
    {
        $product = Product::create([
            'category_id' => $request->category_id,
            'brand_id' => $request->brand_id,
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'discount' => $request->discount ?? 0,
            'status' => $request->status,
            'is_featured' => $request->is_featured ?? false,
            'is_new_arrival' => $request->is_new_arrival ?? false,
        ]);

        if ($request->has('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => $index === 0,
                ]);
            }
        }

        if ($request->has('variants')) {
            foreach ($request->variants as $variant) {
                ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $variant['size'],
                    'color' => $variant['color'],
                    'sku' => $variant['sku'],
                    'stock_quantity' => $variant['stock_quantity'],
                ]);
            }
        }

        if ($product->variants()->count() === 0) {
            ProductVariant::create([
                'product_id' => $product->id,
                'size' => 'One Size',
                'color' => 'Default',
                'sku' => 'PRD-' . $product->id . '-DEF',
                'stock_quantity' => 100,
            ]);
        }

        AuditLogService::log(auth()->id(), 'create', 'products', $product->id, $product->name);

        return response()->json($product->load('images', 'variants'), 201);
    }

    public function show(Product $product)
    {
        $product->load(['category', 'brand', 'images', 'variants', 'reviews' => function ($query) {
            $query->where('status', 'approved');
        }]);

        $product->images->each(function ($image) {
            $image->image_url = url('storage/' . $image->image_path);
        });

        return response()->json($product);
    }

    public function update(ProductRequest $request, Product $product)
    {
        $product->update([
            'category_id' => $request->category_id,
            'brand_id' => $request->brand_id,
            'name' => $request->name,
            'description' => $request->description,
            'price' => $request->price,
            'discount' => $request->discount ?? 0,
            'status' => $request->status,
            'is_featured' => $request->is_featured ?? false,
            'is_new_arrival' => $request->is_new_arrival ?? false,
        ]);

        if ($request->has('images')) {
            $product->images()->delete();
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => $index === 0,
                ]);
            }
        }

        if ($request->has('variants')) {
            $product->variants()->delete();
            foreach ($request->variants as $variant) {
                ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $variant['size'],
                    'color' => $variant['color'],
                    'sku' => $variant['sku'],
                    'stock_quantity' => $variant['stock_quantity'],
                ]);
            }
        }

        if ($product->variants()->count() === 0) {
            ProductVariant::create([
                'product_id' => $product->id,
                'size' => 'One Size',
                'color' => 'Default',
                'sku' => 'PRD-' . $product->id . '-DEF',
                'stock_quantity' => 100,
            ]);
        }

        AuditLogService::log(auth()->id(), 'update', 'products', $product->id, $product->name);

        return response()->json($product->load('images', 'variants'));
    }

    public function destroy(Product $product)
    {
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }
        $product->images()->delete();
        $product->variants()->delete();
        $productName = $product->name;
        $product->delete();

        AuditLogService::log(auth()->id(), 'delete', 'products', $product->id, $productName);

        return response()->json(['message' => 'Product deleted successfully']);
    }

    public function destroyVariant(ProductVariant $variant)
    {
        $label = $variant->sku;
        $variant->delete();

        AuditLogService::log(auth()->id(), 'delete', 'product_variants', $variant->id, $label);

        return response()->json(['message' => 'Variant deleted successfully']);
    }
}
