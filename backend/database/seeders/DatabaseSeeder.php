<?php

namespace Database\Seeders;

use App\Models\Borrowing;
use App\Models\Expense;
use App\Models\Salary;
use App\Models\Saving;
use App\Models\Schedule;
use App\Support\CurrencyHelper;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $salaries = [
            [1, '2027-01-25', 'Main Salary', 850, 'received', 'January base salary'],
            [2, '2027-02-25', 'Main Salary', 850, 'received', 'February base salary'],
            [3, '2027-03-25', 'Main Salary', 900, 'received', 'Salary + Q1 performance bonus'],
            [4, '2027-04-25', 'Main Salary', 850, 'pending', 'April salary'],
            [5, '2027-05-25', 'Main Salary', 850, 'pending', 'May salary'],
            [6, '2027-06-25', 'Main Salary', 950, 'pending', 'Mid-year bonus'],
            [7, '2027-07-25', 'Main Salary', 850, 'pending', 'July salary'],
            [8, '2027-08-25', 'Main Salary', 850, 'pending', 'August salary'],
            [9, '2027-09-25', 'Main Salary', 850, 'pending', 'September salary'],
            [10, '2027-10-25', 'Main Salary', 850, 'pending', 'October salary'],
            [11, '2027-11-25', 'Main Salary', 850, 'pending', 'November salary'],
            [12, '2027-12-25', 'Main Salary', 1050, 'pending', 'Year-end salary + bonus'],
        ];

        foreach ($salaries as [$month, $payDate, $source, $usd, $status, $note]) {
            Salary::create([
                'year' => 2027,
                'month' => $month,
                'pay_date' => $payDate,
                'source' => $source,
                'amount_usd' => $usd,
                'amount_khr' => round($usd * CurrencyHelper::RATE_KHR_PER_USD, 2),
                'status' => $status,
                'note' => $note,
            ]);
        }

        $sampleExpenses = [
            ['2027-01-01', 'Drink', 12000, 'Coffee & tea', 'ABA'],
            ['2027-01-02', 'Food/meals', 22000, 'Lunch & dinner', 'Cash'],
            ['2027-01-03', 'Rent room', 280000, 'Monthly room rent', 'ABA'],
            ['2027-01-03', 'WiFi', 60000, 'Home fiber WiFi', 'ABA'],
            ['2027-01-04', 'Electricity', 45000, 'EDC bill', 'ABA'],
            ['2027-01-04', 'Water', 15000, 'Water bill', 'ABA'],
            ['2027-01-06', 'Gym', 40000, 'Gym membership', 'Cash'],
            ['2027-01-08', 'Gas/សាំង', 35000, 'Motorbike fuel', 'Cash'],
            ['2027-01-10', 'Movie', 41000, 'Weekend cinema', 'ABA'],
            ['2027-01-12', 'Necessary', 120000, 'Groceries & toiletries', 'ABA'],
            ['2027-01-15', 'Food/meals', 38000, 'Team lunch', 'Cash'],
            ['2027-01-17', 'Drink', 18000, 'Matcha & smoothies', 'Cash'],
            ['2027-01-19', 'Services', 50000, 'Motorbike oil change', 'Cash'],
            ['2027-01-22', 'Necessary', 95000, 'Household items', 'ABA'],
            ['2027-01-25', 'Food/meals', 45000, 'Payday dinner', 'ABA'],
            ['2027-01-28', 'Other', 30000, 'Phone top-up & parking', 'Cash'],
            ['2027-01-30', 'Gas/សាំង', 32000, 'Fuel refill', 'Cash'],

            ['2027-02-02', 'Rent room', 280000, 'Monthly room rent', 'ABA'],
            ['2027-02-02', 'WiFi', 60000, 'Home fiber WiFi', 'ABA'],
            ['2027-02-04', 'Electricity', 48000, 'EDC bill', 'ABA'],
            ['2027-02-05', 'Food/meals', 42000, 'Meals', 'Cash'],
            ['2027-02-09', 'Gym', 40000, 'Gym membership', 'Cash'],
            ['2027-02-14', 'Movie', 65000, 'Valentine movie & snacks', 'ABA'],
            ['2027-02-18', 'Necessary', 140000, 'Groceries', 'ABA'],
            ['2027-02-23', 'Gas/សាំង', 40000, 'Fuel', 'Cash'],
            ['2027-02-26', 'Other', 45000, 'Misc & top-up', 'Cash'],

            ['2027-03-01', 'Rent room', 280000, 'Monthly room rent', 'ABA'],
            ['2027-03-03', 'Electricity', 52000, 'EDC bill', 'ABA'],
            ['2027-03-07', 'Food/meals', 55000, 'Weekly meals', 'Cash'],
            ['2027-03-11', 'Drink', 24000, 'Coffee', 'Cash'],
            ['2027-03-16', 'Necessary', 110000, 'Supplies', 'ABA'],
            ['2027-03-21', 'Gym', 40000, 'Gym', 'Cash'],
            ['2027-03-26', 'Gas/សាំង', 36000, 'Fuel', 'Cash'],
        ];

        foreach ($sampleExpenses as [$date, $cat, $khr, $note, $method]) {
            Expense::create([
                'date' => $date,
                'category' => $cat,
                'amount_khr' => $khr,
                'amount_usd' => round($khr / CurrencyHelper::RATE_KHR_PER_USD, 2),
                'payment_method' => $method,
                'note' => $note,
            ]);
        }

        $savings = [
            ['2027-01-26', 'Salary Saving', 'deposit', 250, '2027 Emergency & House Fund', 'January auto-save'],
            ['2027-01-28', 'Wallet Saving', 'deposit', 35, 'Cash Jar', 'Spare change'],
            ['2027-02-26', 'Salary Saving', 'deposit', 260, '2027 Emergency & House Fund', 'February auto-save'],
            ['2027-02-27', 'Invest', 'deposit', 100, 'Index / Gold', 'Monthly investment'],
            ['2027-03-26', 'Salary Saving', 'deposit', 300, '2027 Emergency & House Fund', 'March bonus save'],
        ];

        foreach ($savings as [$date, $bucket, $type, $usd, $goal, $note]) {
            Saving::create([
                'date' => $date,
                'bucket' => $bucket,
                'type' => $type,
                'amount_usd' => $usd,
                'amount_khr' => round($usd * CurrencyHelper::RATE_KHR_PER_USD, 2),
                'goal_name' => $goal,
                'note' => $note,
            ]);
        }

        $schedules = [
            ['Room Rent', 'expense', 'Rent room', 280000, 1, null, 'monthly', 'paid', 'Pay landlord via ABA'],
            ['Home WiFi', 'expense', 'WiFi', 60000, 3, null, 'monthly', 'paid', 'Fiber internet'],
            ['Electricity (EDC)', 'expense', 'Electricity', 48000, 20, 25, 'monthly', 'upcoming', 'Pay between 20th and 25th'],
            ['Water Bill', 'expense', 'Water', 15000, 5, null, 'monthly', 'upcoming', 'PPWSA'],
            ['Gym Membership', 'expense', 'Gym', 40000, 10, null, 'monthly', 'upcoming', 'Monthly pass'],
            ['Monthly Salary', 'income', 'Salary', 3442500, 25, null, 'monthly', 'upcoming', 'Payday'],
            ['Auto Transfer to Saving', 'saving', 'Salary Saving', 1012500, 26, null, 'monthly', 'upcoming', 'Move $250 to savings'],
        ];

        foreach ($schedules as [$title, $kind, $cat, $khr, $dueDay, $dueEndDay, $freq, $status, $note]) {
            Schedule::create([
                'title' => $title,
                'kind' => $kind,
                'category' => $cat,
                'amount_khr' => $khr,
                'amount_usd' => round($khr / CurrencyHelper::RATE_KHR_PER_USD, 2),
                'due_day' => $dueDay,
                'due_end_day' => $dueEndDay,
                'frequency' => $freq,
                'status' => $status,
                'note' => $note,
            ]);
        }

        Borrowing::create([
            'person_name' => 'Vanny',
            'date' => '2027-01-12',
            'direction' => 'lent',
            'amount_khr' => 20000,
            'amount_usd' => round(20000 / CurrencyHelper::RATE_KHR_PER_USD, 2),
            'is_settled' => false,
            'note' => 'Lunch split',
        ]);
        Borrowing::create([
            'person_name' => 'Vann',
            'date' => '2027-01-18',
            'direction' => 'lent',
            'amount_khr' => 12150,
            'amount_usd' => 3.00,
            'is_settled' => false,
            'note' => 'Coffee',
        ]);
    }
}
