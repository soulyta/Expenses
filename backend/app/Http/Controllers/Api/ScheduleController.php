<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    public function index(): JsonResponse
    {
        $items = Schedule::orderBy('due_day')->orderBy('id')->get();

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:120',
            'kind' => 'required|in:expense,income,saving',
            'category' => 'required|string|max:80',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'due_day' => 'required|integer|min:1|max:31',
            'due_end_day' => 'nullable|integer|min:1|max:31',
            'scheduled_date' => 'nullable|date',
            'frequency' => 'nullable|in:monthly,weekly,one-time',
            'status' => 'nullable|in:upcoming,paid,skipped',
            'note' => 'nullable|string|max:255',
        ]);

        $amounts = CurrencyHelper::normalize(
            $validated['amount_khr'] ?? null,
            $validated['amount_usd'] ?? null
        );

        $schedule = Schedule::create([
            'title' => $validated['title'],
            'kind' => $validated['kind'],
            'category' => $validated['category'],
            'amount_khr' => $amounts['khr'],
            'amount_usd' => $amounts['usd'],
            'due_day' => $validated['due_day'],
            'due_end_day' => $validated['due_end_day'] ?? null,
            'scheduled_date' => $validated['scheduled_date'] ?? null,
            'frequency' => $validated['frequency'] ?? 'monthly',
            'status' => $validated['status'] ?? 'upcoming',
            'note' => $validated['note'] ?? null,
        ]);

        return response()->json(['data' => $schedule], 201);
    }

    public function update(Request $request, Schedule $schedule): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:120',
            'kind' => 'sometimes|in:expense,income,saving',
            'category' => 'sometimes|string|max:80',
            'amount_khr' => 'nullable|numeric|min:0',
            'amount_usd' => 'nullable|numeric|min:0',
            'due_day' => 'sometimes|integer|min:1|max:31',
            'due_end_day' => 'nullable|integer|min:1|max:31',
            'scheduled_date' => 'nullable|date',
            'frequency' => 'nullable|in:monthly,weekly,one-time',
            'status' => 'nullable|in:upcoming,paid,skipped',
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

        $schedule->update($validated);

        return response()->json(['data' => $schedule]);
    }

    public function destroy(Schedule $schedule): JsonResponse
    {
        $schedule->delete();

        return response()->json(['deleted' => true]);
    }
}
