<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Saving extends Model
{
    protected $fillable = [
        'date',
        'bucket',
        'type',
        'amount_usd',
        'amount_khr',
        'goal_name',
        'note',
    ];

    protected $casts = [
        'amount_usd' => 'float',
        'amount_khr' => 'float',
    ];
}
