<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'courier_name',
        'delivery_method',
        'delivery_fee',
        'tracking_number',
        'status',
        'delivery_date',
        'proof_of_delivery',
        'notes',
    ];

    protected $casts = [
        'delivery_fee' => 'decimal:2',
        'delivery_date' => 'date',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }
}
