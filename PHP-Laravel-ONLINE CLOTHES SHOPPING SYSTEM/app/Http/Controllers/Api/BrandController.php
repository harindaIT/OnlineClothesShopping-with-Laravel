<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\BrandRequest;
use App\Models\Brand;
use App\Services\AuditLogService;
use Illuminate\Http\Request;

class BrandController extends Controller
{
    public function index()
    {
        $brands = Brand::where('status', 'active')->get();
        return response()->json($brands);
    }

    public function store(BrandRequest $request)
    {
        $brand = Brand::create($request->validated());
        AuditLogService::log(auth()->id(), 'create', 'brands', $brand->id, $brand->name);
        return response()->json($brand, 201);
    }

    public function show(Brand $brand)
    {
        return response()->json($brand->load('products'));
    }

    public function update(BrandRequest $request, Brand $brand)
    {
        $brand->update($request->validated());
        AuditLogService::log(auth()->id(), 'update', 'brands', $brand->id, $brand->name);
        return response()->json($brand);
    }

    public function destroy(Brand $brand)
    {
        $brandName = $brand->name;
        $brand->delete();
        AuditLogService::log(auth()->id(), 'delete', 'brands', $brand->id, $brandName);
        return response()->json(['message' => 'Brand deleted successfully']);
    }
}
