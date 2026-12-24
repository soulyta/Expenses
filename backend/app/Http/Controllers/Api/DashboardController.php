<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Borrowing;
use App\Models\Expense;
use App\Models\Salary;
use App\Models\Saving;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    private const MONTH_NAMES = [
        1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
        5 => 'May', 6 => 'Jun', 7 => 'Jul', 8 => 'Aug',
        9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
    ];

    public function index(Request $request): JsonResponse
    {
        $yearParam = $request->query('year', 2027);
        $isAllYears = $yearParam === 'all' || (int) $yearParam === 0;
        $year = $isAllYears ? 0 : (int) $yearParam;

        $monthParam = $request->query('month', 1);
        $isAllMonths = $monthParam === 'all' || (int) $monthParam === 0;
        $month = $isAllMonths ? 0 : (int) $monthParam;

        $yearExpenses = $isAllYears
            ? Expense::all()
            : Expense::whereBetween('date', [sprintf('%04d-01-01', $year), sprintf('%04d-12-31', $year)])->get();

        $yearSalaries = $isAllYears
            ? Salary::all()
            : Salary::where('year', $year)->get();

        $yearSavings = $isAllYears
            ? Saving::all()
            : Saving::whereBetween('date', [sprintf('%04d-01-01', $year), sprintf('%04d-12-31', $year)])->get();

        $monthExpenses = $isAllMonths
            ? $yearExpenses
            : $yearExpenses->filter(fn ($e) => (int) date('n', strtotime($e->date)) === $month);

        $monthSalaries = $isAllMonths
            ? $yearSalaries
            : $yearSalaries->where('month', $month);

        $monthSavings = $isAllMonths
            ? $yearSavings
            : $yearSavings->filter(fn ($s) => (int) date('n', strtotime($s->date)) === $month);

        $monthExpenseUsd = round($monthExpenses->sum('amount_usd'), 2);
        $monthExpenseKhr = round($monthExpenses->sum('amount_khr'), 2);
        $monthIncomeUsd = round($monthSalaries->sum('amount_usd'), 2);
        $monthIncomeKhr = round($monthSalaries->sum('amount_khr'), 2);

        $monthSavingNetUsd = round(
            $monthSavings->where('type', 'deposit')->sum('amount_usd')
            - $monthSavings->where('type', 'withdraw')->sum('amount_usd'),
            2
        );

        $yearExpenseUsd = round($yearExpenses->sum('amount_usd'), 2);
        $yearExpenseKhr = round($yearExpenses->sum('amount_khr'), 2);
        $yearIncomeUsd = round($yearSalaries->sum('amount_usd'), 2);
        $yearIncomeKhr = round($yearSalaries->sum('amount_khr'), 2);

        $yearSavingNetUsd = round(
            $yearSavings->where('type', 'deposit')->sum('amount_usd')
            - $yearSavings->where('type', 'withdraw')->sum('amount_usd'),
            2
        );

        // Monthly series for Line & Bar charts (Jan - Dec)
        $monthlySeries = [];
        for ($m = 1; $m <= 12; $m++) {
            $mExp = $yearExpenses->filter(fn ($e) => (int) date('n', strtotime($e->date)) === $m);
            $mSal = $yearSalaries->where('month', $m);
            $mSav = $yearSavings->filter(fn ($s) => (int) date('n', strtotime($s->date)) === $m);

            $expUsd = round($mExp->sum('amount_usd'), 2);
            $incUsd = round($mSal->sum('amount_usd'), 2);
            $savUsd = round(
                $mSav->where('type', 'deposit')->sum('amount_usd')
                - $mSav->where('type', 'withdraw')->sum('amount_usd'),
                2
            );

            $monthlySeries[] = [
                'month' => self::MONTH_NAMES[$m],
                'month_num' => $m,
                'income_usd' => $incUsd,
                'expense_usd' => $expUsd,
                'saving_usd' => max(0, $savUsd),
                'balance_usd' => round($incUsd - $expUsd, 2),
            ];
        }

        // Daily series for the selected month (Line chart option)
        $safeMonth = $isAllMonths ? 1 : $month;
        $safeYear = $isAllYears ? 2027 : $year;
        $daysInMonth = $isAllMonths ? 31 : cal_days_in_month(CAL_GREGORIAN, $safeMonth, $safeYear);
        $dailySeries = [];
        for ($d = 1; $d <= $daysInMonth; $d++) {
            $dayExp = $monthExpenses->filter(fn ($e) => (int) date('j', strtotime($e->date)) === $d);
            $dateStr = sprintf('%04d-%02d-%02d', $safeYear, $safeMonth, $d);
            $dailySeries[] = [
                'day' => (string) $d,
                'date' => $dateStr,
                'expense_usd' => round($dayExp->sum('amount_usd'), 2),
                'expense_khr' => round($dayExp->sum('amount_khr'), 2),
            ];
        }

        // Donut 1: Income vs Outcome vs Saving (Selected Month & Full Year)
        $monthRemainingUsd = max(0, round($monthIncomeUsd - $monthExpenseUsd - max(0, $monthSavingNetUsd), 2));
        $yearRemainingUsd = max(0, round($yearIncomeUsd - $yearExpenseUsd - max(0, $yearSavingNetUsd), 2));

        $incomeOutcomeDonut = [
            'month' => [
                ['name' => 'Income (Salary)', 'value' => $monthIncomeUsd, 'color' => '#10b981'],
                ['name' => 'Outcome (Expenses)', 'value' => $monthExpenseUsd, 'color' => '#f43f5e'],
                ['name' => 'Saving', 'value' => max(0, $monthSavingNetUsd), 'color' => '#6366f1'],
                ['name' => 'Remaining Cash', 'value' => $monthRemainingUsd, 'color' => '#06b6d4'],
            ],
            'year' => [
                ['name' => 'Income (Salary)', 'value' => $yearIncomeUsd, 'color' => '#10b981'],
                ['name' => 'Outcome (Expenses)', 'value' => $yearExpenseUsd, 'color' => '#f43f5e'],
                ['name' => 'Saving', 'value' => max(0, $yearSavingNetUsd), 'color' => '#6366f1'],
                ['name' => 'Remaining Cash', 'value' => $yearRemainingUsd, 'color' => '#06b6d4'],
            ],
        ];

        // Donut 2: Weekly spending in selected month (Week 1..5)
        $weeklyMonth = $this->groupExpensesByWeekOfMonth($monthExpenses);
        // Donut 3: Weekly spending across the year (Week 1..5 pattern across all months)
        $weeklyYear = $this->groupExpensesByWeekOfMonth($yearExpenses);

        // Category breakdown for Bar/Pie
        $categoryBreakdown = $monthExpenses
            ->groupBy('category')
            ->map(fn ($items, $cat) => [
                'category' => $cat,
                'amount_usd' => round($items->sum('amount_usd'), 2),
                'amount_khr' => round($items->sum('amount_khr'), 2),
                'count' => $items->count(),
            ])
            ->sortByDesc('amount_usd')
            ->values();

        // Saving buckets
        $savingBuckets = Saving::all()
            ->groupBy('bucket')
            ->map(fn ($items, $bucket) => [
                'bucket' => $bucket,
                'balance_usd' => round(
                    $items->where('type', 'deposit')->sum('amount_usd')
                    - $items->where('type', 'withdraw')->sum('amount_usd'),
                    2
                ),
            ])
            ->values();

        $upcomingSchedules = Schedule::orderBy('due_day')
            ->limit(6)
            ->get();

        $openBorrowings = Borrowing::where('is_settled', false)->get();

        return response()->json([
            'year' => $year,
            'month' => $month,
            'kpis' => [
                'month_income_usd' => $monthIncomeUsd,
                'month_income_khr' => $monthIncomeKhr,
                'month_expense_usd' => $monthExpenseUsd,
                'month_expense_khr' => $monthExpenseKhr,
                'month_saving_usd' => $monthSavingNetUsd,
                'month_balance_usd' => round($monthIncomeUsd - $monthExpenseUsd, 2),
                'year_income_usd' => $yearIncomeUsd,
                'year_expense_usd' => $yearExpenseUsd,
                'year_saving_usd' => $yearSavingNetUsd,
                'year_balance_usd' => round($yearIncomeUsd - $yearExpenseUsd, 2),
                'savings_rate' => $yearIncomeUsd > 0 ? round(($yearSavingNetUsd / $yearIncomeUsd) * 100, 1) : 0,
                'lent_open_usd' => round($openBorrowings->where('direction', 'lent')->sum('amount_usd'), 2),
                'borrowed_open_usd' => round($openBorrowings->where('direction', 'borrowed')->sum('amount_usd'), 2),
            ],
            'monthly_series' => $monthlySeries,
            'daily_series' => $dailySeries,
            'income_outcome_donut' => $incomeOutcomeDonut,
            'weekly_month_donut' => $weeklyMonth,
            'weekly_year_donut' => $weeklyYear,
            'category_breakdown' => $categoryBreakdown,
            'saving_buckets' => $savingBuckets,
            'upcoming_schedules' => $upcomingSchedules,
        ]);
    }

    private function groupExpensesByWeekOfMonth($expenses): array
    {
        $buckets = [
            'Week 1 (1-7)' => 0.0,
            'Week 2 (8-14)' => 0.0,
            'Week 3 (15-21)' => 0.0,
            'Week 4 (22-28)' => 0.0,
            'Week 5 (29-31)' => 0.0,
        ];

        foreach ($expenses as $expense) {
            $day = (int) date('j', strtotime($expense->date));
            if ($day <= 7) {
                $buckets['Week 1 (1-7)'] += $expense->amount_usd;
            } elseif ($day <= 14) {
                $buckets['Week 2 (8-14)'] += $expense->amount_usd;
            } elseif ($day <= 21) {
                $buckets['Week 3 (15-21)'] += $expense->amount_usd;
            } elseif ($day <= 28) {
                $buckets['Week 4 (22-28)'] += $expense->amount_usd;
            } else {
                $buckets['Week 5 (29-31)'] += $expense->amount_usd;
            }
        }

        $colors = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
        $result = [];
        $i = 0;
        foreach ($buckets as $label => $total) {
            $result[] = [
                'name' => $label,
                'value' => round($total, 2),
                'color' => $colors[$i % count($colors)],
            ];
            $i++;
        }

        return $result;
    }
}
