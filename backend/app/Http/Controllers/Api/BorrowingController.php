<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Borrowing;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BorrowingController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Borrowing::orderBy('is_settled')->orderByDesc('date')->get();

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'person_name' => 'required|string|max:100',
            'date' => 'required|date',
            'direction' => 'required|in:lent,borrowed',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'is_settled' => 'nullable|boolean',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        $borrowing = Borrowing::create([
            'person_name' => $validated['person_name'],
            'date' => $validated['date'],
            'direction' => $validated['direction'],
            'amount_khr' => $amounts['khr'],
            'amount_usd' => $amounts['usd'],
            'is_settled' => $validated['is_settled'] ?? false,
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $borrowing], 201);
    }

    public function update(Request $request, Borrowing $borrowing): JsonResponse
    {
        $validated = $request->validate([
            'person_name' => 'sometimes|string|max:100',
            'date' => 'sometimes|date',
            'direction' => 'sometimes|in:lent,borrowed',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'is_settled' => 'sometimes|boolean',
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

        $borrowing->update($validated);

        return response()->json(['data' => $borrowing]);
    }

    public function destroy(Borrowing $borrowing): JsonResponse
    {
        $borrowing->delete();

        return response()->json(['deleted' => true]);
    }
}
