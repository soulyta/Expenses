<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Borrowing extends Model
{
    protected $fillable = [
        'person_name',
        'date',
        'direction',
        'amount_khr',
        'amount_usd',
        'is_settled',
        'note',
    ];

    protected $casts = [
        'amount_khr' => 'float',
        'amount_usd' => 'float',
        'is_settled' => 'boolean',
    ];
}
