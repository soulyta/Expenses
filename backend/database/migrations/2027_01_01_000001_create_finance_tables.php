<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('expenses', function (Blueprint $table) {
            $table->id();
            $table->date('date')->index();
            $table->string('category')->index();
            $table->decimal('amount_khr', 14, 2)->default(0);
            $table->decimal('amount_usd', 12, 2)->default(0);
            $table->string('payment_method')->default('Cash');
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('salaries', function (Blueprint $table) {
            $table->id();
            $table->integer('year')->default(2027)->index();
            $table->integer('month')->index();
            $table->date('pay_date');
            $table->string('source')->default('Main Salary');
            $table->decimal('amount_usd', 12, 2)->default(0);
            $table->decimal('amount_khr', 14, 2)->default(0);
            $table->string('status')->default('received');
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('savings', function (Blueprint $table) {
            $table->id();
            $table->date('date')->index();
            $table->string('bucket')->default('Salary Saving');
            $table->string('type')->default('deposit'); // deposit | withdraw
            $table->decimal('amount_usd', 12, 2)->default(0);
            $table->decimal('amount_khr', 14, 2)->default(0);
            $table->string('goal_name')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('kind')->default('expense'); // expense | income | saving
            $table->string('category')->default('Bills');
            $table->decimal('amount_khr', 14, 2)->default(0);
            $table->decimal('amount_usd', 12, 2)->default(0);
            $table->integer('due_day')->default(1);
            $table->date('scheduled_date')->nullable();
            $table->string('frequency')->default('monthly'); // monthly | weekly | one-time
            $table->string('status')->default('upcoming'); // upcoming | paid | skipped
            $table->string('note')->nullable();
            $table->timestamps();
        });

        Schema::create('borrowings', function (Blueprint $table) {
            $table->id();
            $table->string('person_name');
            $table->date('date');
            $table->string('direction')->default('lent'); // lent | borrowed
            $table->decimal('amount_khr', 14, 2)->default(0);
            $table->decimal('amount_usd', 12, 2)->default(0);
            $table->boolean('is_settled')->default(false);
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('borrowings');
        Schema::dropIfExists('schedules');
        Schema::dropIfExists('savings');
        Schema::dropIfExists('salaries');
        Schema::dropIfExists('expenses');
    }
};
