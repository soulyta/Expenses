<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Saving;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Saving::query()->orderByDesc('date')->orderByDesc('id');
        if ($request->filled('year') && $request->query('year') !== 'all' && (int) $request->query('year') > 0) {
            $query->whereYear('date', (int) $request->query('year'));
        }
        $items = $query->get();

        $buckets = $items->groupBy('bucket')->map(function ($group, $name) {
            $deposits = $group->where('type', 'deposit')->sum('amount_usd');
            $withdraws = $group->where('type', 'withdraw')->sum('amount_usd');

            return [
                'bucket' => $name,
                'balance_usd' => round($deposits - $withdraws, 2),
                'balance_khr' => round(($deposits - $withdraws) * CurrencyHelper::RATE_KHR_PER_USD, 2),
                'deposits_usd' => round($deposits, 2),
                'withdraws_usd' => round($withdraws, 2),
            ];
        })->values();

        $totalUsd = round($buckets->sum('balance_usd'), 2);

        return response()->json([
            'data' => $items,
            'buckets' => $buckets,
            'totals' => [
                'usd' => $totalUsd,
                'khr' => round($totalUsd * CurrencyHelper::RATE_KHR_PER_USD, 2),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'bucket' => 'required|string|max:80',
            'type' => 'required|in:deposit,withdraw',
            'amount_usd' => 'nullable|numeric|min:0',
            'amount_khr' => 'nullable|numeric|min:0',
            'goal_name' => 'nullable|string|max:100',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        $saving = Saving::create([
            'date' => $validated['date'],
            'bucket' => $validated['bucket'],
            'type' => $validated['type'],
            'amount_usd' => $amounts['usd'],
            'amount_khr' => $amounts['khr'],
            'goal_name' => $validated['goal_name'] ?? null,
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $saving], 201);
    }

    public function update(Request $request, Saving $saving): JsonResponse
    {
        $validated = $request->validate([
            'date' => 'sometimes|date',
            'bucket' => 'sometimes|string|max:80',
            'type' => 'sometimes|in:deposit,withdraw',
            'amount_usd' => 'nullable|numeric|min:0',
            'amount_khr' => 'nullable|numeric|min:0',
            'goal_name' => 'nullable|string|max:100',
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

        $saving->update($validated);

        return response()->json(['data' => $saving]);
    }

    public function destroy(Saving $saving): JsonResponse
    {
        $saving->delete();

        return response()->json(['deleted' => true]);
    }
}
