<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Models\Category;
use App\Services\AuditLogService;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::where('status', 'active')->get();
        return response()->json($categories);
    }

    public function store(CategoryRequest $request)
    {
        $category = Category::create($request->validated());
        AuditLogService::log(auth()->id(), 'create', 'categories', $category->id, $category->name);
        return response()->json($category, 201);
    }

    public function show(Category $category)
    {
        return response()->json($category->load('products'));
    }

    public function update(CategoryRequest $request, Category $category)
    {
        $category->update($request->validated());
        AuditLogService::log(auth()->id(), 'update', 'categories', $category->id, $category->name);
        return response()->json($category);
    }

    public function destroy(Category $category)
    {
        $categoryName = $category->name;
        $category->delete();
        AuditLogService::log(auth()->id(), 'delete', 'categories', $category->id, $categoryName);
        return response()->json(['message' => 'Category deleted successfully']);
    }
}
