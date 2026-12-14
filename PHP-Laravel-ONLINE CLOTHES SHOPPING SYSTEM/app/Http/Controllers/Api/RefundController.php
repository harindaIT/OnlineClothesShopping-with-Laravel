<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RefundController extends Controller
{
    public function index(Request $request)
    {
        $query = Refund::with(['payment.order.user', 'order.user'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'payment_id' => 'required|exists:payments,id',
            'amount' => 'required|numeric|min:0.01',
            'reason' => 'required|string',
        ]);

        $payment = Payment::with('order')->findOrFail($request->payment_id);

        if ($payment->status !== 'successful') {
            return response()->json(['message' => 'Only successful payments can be refunded'], 400);
        }

        $existing = Refund::where('payment_id', $payment->id)
            ->whereIn('status', ['pending', 'approved', 'processed'])
            ->sum('amount');

        if ($existing + $request->amount > $payment->amount) {
            return response()->json(['message' => 'Refund amount exceeds payment amount'], 400);
        }

        $refund = Refund::create([
            'payment_id' => $payment->id,
            'order_id' => $payment->order_id,
            'amount' => $request->amount,
            'reason' => $request->reason,
            'status' => 'pending',
            'processed_by' => auth()->id(),
        ]);

        return response()->json($refund->load(['payment.order.user']), 201);
    }

    public function update(Request $request, Refund $refund)
    {
        $request->validate([
            'status' => 'required|in:pending,approved,rejected,processed',
        ]);

        $refund->update([
            'status' => $request->status,
            'processed_at' => in_array($request->status, ['approved', 'processed']) ? now() : $refund->processed_at,
        ]);

        if ($request->status === 'processed') {
            $totalRefunded = Refund::where('payment_id', $refund->payment_id)
                ->where('status', 'processed')
                ->sum('amount');
            if ($totalRefunded >= $refund->payment->amount) {
                $refund->payment->update(['status' => 'refunded']);
            }
        }

        return response()->json($refund->load(['payment.order.user']));
    }

    public function destroy(Refund $refund)
    {
        $refund->delete();
        return response()->json(['message' => 'Refund deleted successfully']);
    }
}
