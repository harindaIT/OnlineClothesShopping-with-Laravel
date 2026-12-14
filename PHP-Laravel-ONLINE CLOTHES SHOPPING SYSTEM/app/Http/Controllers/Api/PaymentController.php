<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PaymentRequest;
use App\Models\Order;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    protected $paymentService;

    public function __construct(PaymentService $paymentService)
    {
        $this->paymentService = $paymentService;
    }

    public function process(PaymentRequest $request)
    {
        $order = Order::findOrFail($request->order_id);

        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($order->status !== 'pending') {
            return response()->json(['message' => 'Order cannot be paid for'], 400);
        }

        if ($order->payment && $order->payment->status !== 'failed') {
            return response()->json(['message' => 'Payment already processed'], 400);
        }

        if ($order->payment && $order->payment->status === 'failed') {
            $order->payment->delete();
        }

        try {
            $payment = $this->paymentService->processPayment($order->id, $request->method, $request->phone_number ?? null);
            return response()->json([
                'message' => $payment->status === 'successful' ? 'Payment successful' : 'Payment failed',
                'payment' => $payment->load('order'),
            ], $payment->status === 'successful' ? 200 : 400);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Payment processing error',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function show(Payment $payment)
    {
        $this->authorize('view', $payment);
        return response()->json($payment->load('order'));
    }

    public function byReference(string $reference)
    {
        $payment = Payment::where('payment_reference', $reference)->with('order.user', 'order.items')->firstOrFail();

        if ($payment->order->user_id !== auth()->id() && !auth()->user()->hasRole('admin')) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($payment);
    }

    public function destroy(Payment $payment)
    {
        $payment->refunds()->delete();
        $payment->delete();
        return response()->json(['message' => 'Payment deleted successfully']);
    }

    public function all(Request $request)
    {
        $query = Payment::with(['order.user', 'order.items', 'refunds'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('method')) {
            $query->where('method', $request->method);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('payment_reference', 'like', "%{$search}%")
                  ->orWhereHas('order', function ($oq) use ($search) {
                      $oq->where('order_number', 'like', "%{$search}%");
                  });
            });
        }

        return response()->json($query->get());
    }
}
