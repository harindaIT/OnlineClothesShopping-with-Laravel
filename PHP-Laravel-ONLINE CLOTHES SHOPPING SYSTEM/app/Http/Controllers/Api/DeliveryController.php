<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Delivery;
use App\Models\Order;
use Illuminate\Http\Request;

class DeliveryController extends Controller
{
    public function index(Request $request)
    {
        $query = Delivery::with(['order.user', 'order.shippingAddress', 'order.items'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('tracking_number', 'like', "%{$search}%")
                  ->orWhere('courier_name', 'like', "%{$search}%")
                  ->orWhereHas('order', function ($oq) use ($search) {
                      $oq->where('order_number', 'like', "%{$search}%")
                         ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
                  });
            });
        }

        $deliveries = $query->get();

        $readyOrders = Order::with(['user', 'shippingAddress', 'items'])
            ->whereIn('status', ['confirmed', 'processing', 'shipped'])
            ->whereDoesntHave('delivery')
            ->latest()
            ->get();

        return response()->json([
            'deliveries' => $deliveries,
            'ready_orders' => $readyOrders,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'order_id' => 'required|exists:orders,id',
            'courier_name' => 'nullable|string',
            'delivery_method' => 'required|in:standard,express,same_day',
            'delivery_fee' => 'nullable|numeric|min:0',
            'tracking_number' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $order = Order::findOrFail($request->order_id);

        if ($order->delivery) {
            return response()->json(['message' => 'Delivery already exists for this order'], 400);
        }

        $delivery = Delivery::create([
            'order_id' => $order->id,
            'courier_name' => $request->courier_name,
            'delivery_method' => $request->delivery_method,
            'delivery_fee' => $request->delivery_fee ?? $order->delivery_fee,
            'tracking_number' => $request->tracking_number,
            'notes' => $request->notes,
            'status' => 'pending',
        ]);

        if (in_array($order->status, ['pending', 'confirmed'])) {
            $order->update(['status' => 'processing']);
        }

        $this->syncOrderTotal($order->fresh('delivery'));

        return response()->json($delivery->load(['order.user', 'order.shippingAddress']), 201);
    }

    public function update(Request $request, Delivery $delivery)
    {
        $request->validate([
            'courier_name' => 'nullable|string',
            'delivery_method' => 'nullable|in:standard,express,same_day',
            'delivery_fee' => 'nullable|numeric|min:0',
            'tracking_number' => 'nullable|string',
            'status' => 'nullable|in:pending,picked_up,in_transit,out_for_delivery,delivered,failed',
            'delivery_date' => 'nullable|date',
            'proof_of_delivery' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $delivery->update($request->only([
            'courier_name', 'delivery_method', 'delivery_fee', 'tracking_number',
            'status', 'delivery_date', 'proof_of_delivery', 'notes',
        ]));

        $this->syncOrderTotal($delivery->order);

        if ($request->status === 'delivered' && $delivery->order->status !== 'delivered') {
            $delivery->order->update(['status' => 'delivered']);
        } elseif ($request->status === 'failed' && !in_array($delivery->order->status, ['delivered', 'canceled'])) {
            // keep order status; failed delivery attempts are tracked on the delivery record
        }

        return response()->json($delivery->load(['order.user', 'order.shippingAddress', 'order.items']));
    }

    private function syncOrderTotal(Order $order): void
    {
        $deliveryFee = $order->delivery?->delivery_fee ?? $order->delivery_fee;
        $order->update([
            'delivery_fee' => $deliveryFee,
            'total_amount' => $order->subtotal - $order->discount + $deliveryFee,
        ]);

        if ($order->payment) {
            $order->payment->update(['amount' => $order->total_amount]);
        }
    }

    public function destroy(Delivery $delivery)
    {
        $order = $delivery->order;
        $delivery->delete();

        $checkoutFee = 5;
        $order->update([
            'delivery_fee' => $checkoutFee,
            'total_amount' => $order->subtotal - $order->discount + $checkoutFee,
        ]);
        if ($order->payment) {
            $order->payment->update(['amount' => $order->total_amount]);
        }

        return response()->json(['message' => 'Delivery deleted successfully']);
    }
}
