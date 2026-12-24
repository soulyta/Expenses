<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Salary extends Model
{
    protected $fillable = [
        'year',
        'month',
        'pay_date',
        'source',
        'amount_usd',
        'amount_khr',
        'status',
        'note',
    ];

    protected $casts = [
        'year' => 'integer',
        'month' => 'integer',
        'amount_usd' => 'float',
        'amount_khr' => 'float',
    ];
}
