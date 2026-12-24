<?php

use App\Http\Controllers\Api\BorrowingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\ImportController;
use App\Http\Controllers\Api\SalaryController;
use App\Http\Controllers\Api\SavingController;
use App\Http\Controllers\Api\ScheduleController;
use Illuminate\Support\Facades\Route;

Route::get('/dashboard', [DashboardController::class, 'index']);

Route::post('/expenses/bulk', [ExpenseController::class, 'bulkStore']);
Route::apiResource('expenses', ExpenseController::class)->except(['show']);
Route::apiResource('salaries', SalaryController::class)->except(['show']);
Route::apiResource('savings', SavingController::class)->except(['show']);
Route::apiResource('schedules', ScheduleController::class)->except(['show']);
Route::apiResource('borrowings', BorrowingController::class)->except(['show']);

Route::get('/export/excel', [ExportController::class, 'exportExcel']);
Route::post('/import/excel', [ImportController::class, 'importExcel']);
