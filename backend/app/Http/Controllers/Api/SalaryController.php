<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Salary;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SalaryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $yearParam = $request->query('year', 2027);
        $isAllYears = $yearParam === 'all' || (int) $yearParam === 0;

        $query = Salary::query();
        if (!$isAllYears) {
            $query->where('year', (int) $yearParam);
        }
        $items = $query->orderBy('year')
            ->orderBy('month')
            ->orderBy('pay_date')
            ->get();

        return response()->json([
            'data' => $items,
            'totals' => [
                'usd' => round($items->sum('amount_usd'), 2),
                'khr' => round($items->sum('amount_khr'), 2),
                'received_usd' => round($items->where('status', 'received')->sum('amount_usd'), 2),
                'pending_usd' => round($items->where('status', 'pending')->sum('amount_usd'), 2),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year' => 'nullable|integer|min:2020|max:2100',
            'month' => 'required|integer|min:1|max:12',
            'pay_date' => 'required|date',
            'source' => 'required|string|max:100',
            'amount_usd' => 'nullable|numeric|min:0',
            'amount_khr' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:received,pending',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        $salary = Salary::create([
            'year' => $validated['year'] ?? (int) date('Y', strtotime($validated['pay_date'])),
            'month' => $validated['month'],
            'pay_date' => $validated['pay_date'],
            'source' => $validated['source'],
            'amount_usd' => $amounts['usd'],
            'amount_khr' => $amounts['khr'],
            'status' => $validated['status'] ?? 'received',
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $salary], 201);
    }

    public function update(Request $request, Salary $salary): JsonResponse
    {
        $validated = $request->validate([
            'year' => 'sometimes|integer|min:2020|max:2100',
            'month' => 'sometimes|integer|min:1|max:12',
            'pay_date' => 'sometimes|date',
            'source' => 'sometimes|string|max:100',
            'amount_usd' => 'nullable|numeric|min:0',
            'amount_khr' => 'nullable|numeric|min:0',
            'status' => 'nullable|in:received,pending',
            'note' => 'nullable|string|max:255',
        ]);

        if (isset($validated['amount_khr']) || isset($validated['amount_usd'])) {
            $amounts = CurrencyHelper::normalize(
                $validated['amount_khr'] ?? null,
                $validated['amount_usd'] ?? null
            );
            $validated['amount_khr'] = $amounts['khr'];
            $validated['amount_usd'] = $amounts['usd'];
        }

        $salary->update($validated);

        return response()->json(['data' => $salary]);
    }

    public function destroy(Salary $salary): JsonResponse
    {
        $salary->delete();

        return response()->json(['deleted' => true]);
    }
}
