<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\OrderRequest;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    protected $orderService;

    public function __construct(OrderService $orderService)
    {
        $this->orderService = $orderService;
    }

    public function index(Request $request)
    {
        $query = Order::with(['user', 'items.productVariant.product', 'payment', 'shippingAddress'])->latest();

        if (!$request->user()->hasRole('admin')) {
            $query->where('user_id', $request->user()->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        return response()->json($query->get());
    }

    public function store(OrderRequest $request)
    {
        try {
            $order = $this->orderService->createOrder(
                $request->user()->id,
                $request->shipping_address_id,
                $request->coupon_code
            );
            return response()->json($order->load(['items.productVariant.product', 'shippingAddress']), 201);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function show(Order $order)
    {
        $this->authorize('view', $order);
        return response()->json($order->load(['items.productVariant.product', 'payment', 'shippingAddress', 'statusHistories.changedByUser']));
    }

    public function cancel(Order $order)
    {
        try {
            $this->orderService->cancelOrder($order->id, auth()->id());
            return response()->json(['message' => 'Order cancelled successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'status' => 'required|in:pending,confirmed,processing,shipped,canceled',
        ]);

        try {
            $order = $this->orderService->updateOrderStatus($order->id, $request->status, auth()->id());
            return response()->json(['message' => 'Order status updated successfully', 'order' => $order]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 400);
        }
    }

    public function destroy(Order $order)
    {
        $this->authorize('delete', $order);

        DB::transaction(function () use ($order) {
            if ($order->payment) {
                $order->payment->refunds()->delete();
                $order->payment->delete();
            }
            if ($order->delivery) {
                $order->delivery->delete();
            }
            $order->items()->delete();
            $order->statusHistories()->delete();
            $order->delete();
        });

        return response()->json(['message' => 'Order deleted successfully']);
    }
}
