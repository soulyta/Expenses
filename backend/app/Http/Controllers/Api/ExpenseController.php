<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Expense::query()->orderByDesc('date')->orderByDesc('id');

        if ($request->filled('year') && $request->query('year') !== 'all' && (int) $request->query('year') > 0) {
            $query->whereYear('date', (int) $request->query('year'));
        }
        if ($request->filled('month') && $request->query('month') !== 'all' && (int) $request->query('month') > 0) {
            $query->whereMonth('date', (int) $request->query('month'));
        }
        if ($request->filled('category') && $request->query('category') !== 'All') {
            $query->where('category', $request->query('category'));
        }
        if ($request->filled('search')) {
            $term = '%' . $request->query('search') . '%';
            $query->where(function ($q) use ($term) {
                $q->where('note', 'like', $term)
                  ->orWhere('category', 'like', $term)
                  ->orWhere('payment_method', 'like', $term);
            });
        }

        $items = $query->get();

        return response()->json([
            'data' => $items,
            'totals' => [
                'khr' => round($items->sum('amount_khr'), 2),
                'usd' => round($items->sum('amount_usd'), 2),
                'count' => $items->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'category' => 'required|string|max:80',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|string|max:50',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        $expense = Expense::create([
            'date' => $validated['date'],
            'category' => $validated['category'],
            'amount_khr' => $amounts['khr'],
            'amount_usd' => $amounts['usd'],
            'payment_method' => $validated['payment_method'] ?? 'Cash',
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $expense], 201);
    }

    public function bulkStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'payment_method' => 'nullable|string|max:50',
            'items' => 'required|array|min:1',
            'items.*.category' => 'required|string|max:80',
            'items.*.amount_khr' => 'nullable|numeric|min:0',
            'items.*.amount_usd' => 'nullable|numeric|min:0',
            'items.*.note' => 'nullable|string|max:255',
        ]);

        $created = [];
        $method = $validated['payment_method'] ?? 'Cash';

        foreach ($validated['items'] as $item) {
            $khr = $item['amount_khr'] ?? 0;
            $usd = $item['amount_usd'] ?? 0;
            if ($khr <= 0 && $usd <= 0) {
                continue;
            }
            $amounts = CurrencyHelper::normalize((float) $khr, (float) $usd);
            $created[] = Expense::create([
                'date' => $validated['date'],
                'category' => $item['category'],
                'amount_khr' => $amounts['khr'],
                'amount_usd' => $amounts['usd'],
                'payment_method' => $method,
                'note' => $item['note'] ?? null,
            ]);
        }

        return response()->json([
            'data' => $created,
            'count' => count($created),
        ], 201);
    }

    public function update(Request $request, Expense $expense): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'sometimes|date',
            'category' => 'sometimes|string|max:80',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|string|max:50',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        if (isset($validated['amount_khr']) || isset($validated['amount_usd'])) {
            $validated['amount_khr'] = $amounts['khr'];
            $validated['amount_usd'] = $amounts['usd'];
        }

        $expense->update($validated);

        return response()->json(['data' => $expense]);
    }

    public function destroy(Expense $expense): JsonResponse
    {
        $expense->delete();

        return response()->json(['deleted' => true]);
    }
}
