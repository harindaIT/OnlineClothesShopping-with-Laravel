<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Models\Review;
use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function productReviews(Product $product)
    {
        $reviews = $product->reviews()->approved()->with('user')->latest()->get();
        return response()->json($reviews);
    }

    public function userReviews(Request $request)
    {
        $reviews = $request->user()->reviews()
            ->with('product')
            ->latest()
            ->get();
        return response()->json($reviews);
    }

    public function all()
    {
        $reviews = Review::with(['product', 'user'])->latest()->get();
        return response()->json($reviews);
    }

    public function store(ReviewRequest $request)
    {
        $existingReview = Review::where('user_id', $request->user()->id)
            ->where('product_id', $request->product_id)
            ->first();

        if ($existingReview) {
            return response()->json(['message' => 'You have already reviewed this product'], 400);
        }

        $hasPurchased = OrderItem::whereHas('order', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id)->where('status', '!=', 'canceled');
            })
            ->whereHas('productVariant', function ($q) use ($request) {
                $q->where('product_id', $request->product_id);
            })
            ->exists();

        if (!$hasPurchased) {
            return response()->json(['message' => 'You can only review products you have purchased'], 403);
        }

        $review = Review::create([
            'user_id' => $request->user()->id,
            'product_id' => $request->product_id,
            'rating' => $request->rating,
            'comment' => $request->comment,
            'status' => 'pending',
        ]);

        return response()->json($review->load('user'), 201);
    }

    public function update(ReviewRequest $request, Review $review)
    {
        $this->authorize('update', $review);

        $review->update([
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return response()->json($review->load('user'));
    }

    public function destroy(Review $review)
    {
        $this->authorize('delete', $review);
        $review->delete();
        return response()->json(['message' => 'Review deleted successfully']);
    }
}
