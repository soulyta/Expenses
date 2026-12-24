<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Schedule extends Model
{
    protected $fillable = [
        'title',
        'kind',
        'category',
        'amount_khr',
        'amount_usd',
        'due_day',
        'due_end_day',
        'scheduled_date',
        'frequency',
        'status',
        'note',
    ];

    protected $casts = [
        'due_day' => 'integer',
        'due_end_day' => 'integer',
        'amount_khr' => 'float',
        'amount_usd' => 'float',
    ];
}
