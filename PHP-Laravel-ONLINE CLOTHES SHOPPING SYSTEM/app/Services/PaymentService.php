<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function processPayment($orderId, $method, $phoneNumber = null)
    {
        return DB::transaction(function () use ($orderId, $method, $phoneNumber) {
            $order = Order::findOrFail($orderId);

            if ($order->status === 'canceled') {
                throw new \Exception('Cannot process payment for canceled order');
            }

            $paymentReference = 'PAY-' . time() . '-' . $order->id;

            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_reference' => $paymentReference,
                'amount' => $order->total_amount,
                'method' => $method,
                'phone_number' => $phoneNumber,
                'status' => 'pending',
            ]);

            $isSuccessful = $this->simulatePayment($method);

            if ($isSuccessful) {
                $payment->update([
                    'status' => 'successful',
                    'paid_at' => now(),
                ]);
            } else {
                $payment->update(['status' => 'failed']);
            }

            return $payment;
        });
    }

    private function simulatePayment($method)
    {
        return true;
    }

    public function processRefund($paymentId, $reason)
    {
        return DB::transaction(function () use ($paymentId, $reason) {
            $payment = Payment::with('order')->findOrFail($paymentId);

            if ($payment->status !== 'successful') {
                throw new \Exception('Cannot refund unsuccessful payment');
            }

            $refund = Refund::create([
                'payment_id' => $payment->id,
                'order_id' => $payment->order_id,
                'amount' => $payment->amount,
                'reason' => $reason,
                'status' => 'processed',
                'processed_at' => now(),
            ]);

            $payment->update(['status' => 'refunded']);

            return $refund;
        });
    }
}
