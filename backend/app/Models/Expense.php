<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    protected $fillable = [
        'date',
        'category',
        'amount_khr',
        'amount_usd',
        'payment_method',
        'note',
    ];

    protected $casts = [
        'amount_khr' => 'float',
        'amount_usd' => 'float',
    ];
}
