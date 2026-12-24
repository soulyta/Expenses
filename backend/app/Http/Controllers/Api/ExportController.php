<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Borrowing;
use App\Models\Expense;
use App\Models\Salary;
use App\Models\Saving;
use App\Support\CurrencyHelper;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    private const CATEGORIES = [
        'Food/meals',
        'Drink',
        'Movie',
        'Gym',
        'Necessary',
        'Gas/សាំង',
        'Services',
        'Other',
        'Rent room',
        'Electricity',
        'Water',
        'WiFi',
    ];

    private const SUMMARY_GROUPS = [
        'Food' => ['Food/meals'],
        'Drink' => ['Drink'],
        'Movie' => ['Movie'],
        'Gym' => ['Gym'],
        'Necessary' => ['Necessary'],
        'Rent room/bills' => ['Rent room', 'Electricity', 'Water', 'WiFi'],
        'Gas/សាំង' => ['Gas/សាំង'],
        'Other' => ['Services', 'Other'],
    ];

    private const MONTH_NAMES = [
        1 => 'January', 2 => 'February', 3 => 'March', 4 => 'April',
        5 => 'May', 6 => 'June', 7 => 'July', 8 => 'August',
        9 => 'September', 10 => 'October', 11 => 'November', 12 => 'December',
    ];

    public function exportExcel(Request $request): StreamedResponse
    {
        $yearParam = $request->query('year', 2027);
        $isAllYears = $yearParam === 'all' || (int) $yearParam === 0;
        $year = $isAllYears ? 0 : (int) $yearParam;
        $monthParam = $request->query('month');
        $hasSpecificMonth = $monthParam !== null && $monthParam !== '' && $monthParam !== 'all' && (int) $monthParam > 0;
        $monthsToExport = $hasSpecificMonth ? [(int) $monthParam] : range(1, 12);

        $yearLabel = $isAllYears ? 'All_Years' : (string) $year;
        $spreadsheet = new Spreadsheet();
        $spreadsheet->getProperties()
            ->setTitle("Monthly Expenses {$yearLabel}")
            ->setCreator('Expenses 2027 App');

        // Build Year summary sheet first
        $yearSheet = $spreadsheet->getActiveSheet();
        $yearSheet->setTitle('Year');
        $this->buildYearSheet($yearSheet, $year);

        // Build Monthly sheets
        foreach ($monthsToExport as $m) {
            $sheet = $spreadsheet->createSheet();
            $sheet->setTitle(self::MONTH_NAMES[$m]);
            $this->buildMonthSheet($sheet, $year, $m);
        }

        $filename = $hasSpecificMonth
            ? sprintf('Monthly_expend_%s_%s.xlsx', $yearLabel, self::MONTH_NAMES[(int) $monthParam])
            : sprintf('Monthly_expend_%s.xlsx', $yearLabel);

        return response()->streamDownload(function () use ($spreadsheet) {
            $writer = new Xlsx($spreadsheet);
            $writer->save('php://output');
        }, $filename, [
            'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ]);
    }

    private function buildMonthSheet($sheet, int $year, int $month): void
    {
        $isAll = $year === 0;
        $monthExpenses = $isAll
            ? Expense::whereMonth('date', $month)->get()
            : Expense::whereYear('date', $year)->whereMonth('date', $month)->get();
        $monthSalaries = $isAll
            ? Salary::where('month', $month)->get()
            : Salary::where('year', $year)->where('month', $month)->get();
        $monthSavings = $isAll
            ? Saving::whereMonth('date', $month)->get()
            : Saving::whereYear('date', $year)->whereMonth('date', $month)->get();
        $borrowings = $isAll
            ? Borrowing::whereMonth('date', $month)->get()
            : Borrowing::whereYear('date', $year)->whereMonth('date', $month)->get();

        // Title
        $sheet->setCellValue('B2', self::MONTH_NAMES[$month] . ' ' . ($isAll ? 'All Years' : $year));
        $sheet->getStyle('B2')->getFont()->setBold(true)->setSize(14);

        // Headers
        $headers = array_merge(['No/days'], self::CATEGORIES, ['Total/day (KHR)', 'Notes']);
        $colIndex = 2; // Column B
        foreach ($headers as $header) {
            $cell = $this->colLetter($colIndex) . '3';
            $sheet->setCellValue($cell, $header);
            $colIndex++;
        }

        $headerRange = 'B3:' . $this->colLetter(1 + count($headers)) . '3';
        $sheet->getStyle($headerRange)->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1E293B']],
            'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER],
        ]);

        // Days 1..31
        $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $month, $isAll ? 2027 : $year);
        for ($day = 1; $day <= 31; $day++) {
            $row = 3 + $day;
            $sheet->setCellValue("B{$row}", $day);
            $dayTotalKhr = 0;
            $notes = [];

            if ($day <= $daysInMonth) {
                $dayItems = $monthExpenses->filter(fn ($e) => (int) date('j', strtotime($e->date)) === $day);

                foreach (self::CATEGORIES as $idx => $cat) {
                    $catSum = $dayItems->where('category', $cat)->sum('amount_khr');
                    if ($catSum > 0) {
                        $col = $this->colLetter(3 + $idx);
                        $sheet->setCellValue("{$col}{$row}", $catSum);
                        $sheet->getStyle("{$col}{$row}")->getNumberFormat()->setFormatCode('#,##0');
                    }
                    $dayTotalKhr += $catSum;
                }

                foreach ($dayItems as $item) {
                    if (!empty($item->note)) {
                        $notes[] = $item->note;
                    }
                }
            }

            $totalCol = $this->colLetter(3 + count(self::CATEGORIES));
            $noteCol = $this->colLetter(4 + count(self::CATEGORIES));
            $sheet->setCellValue("{$totalCol}{$row}", $dayTotalKhr);
            $sheet->getStyle("{$totalCol}{$row}")->getNumberFormat()->setFormatCode('"KHR" #,##0');
            if (!empty($notes)) {
                $sheet->setCellValue("{$noteCol}{$row}", implode('; ', $notes));
            }
        }

        // Row 35: Total/month KHR & Row 36: USD
        $totalKhr = $monthExpenses->sum('amount_khr');
        $totalUsd = $monthExpenses->sum('amount_usd');
        $totalCol = $this->colLetter(3 + count(self::CATEGORIES));
        $labelCol = $this->colLetter(2 + count(self::CATEGORIES));

        $sheet->setCellValue("{$labelCol}35", 'Total/month (KHR)');
        $sheet->setCellValue("{$totalCol}35", $totalKhr);
        $sheet->getStyle("{$totalCol}35")->getNumberFormat()->setFormatCode('"KHR" #,##0.00');

        $sheet->setCellValue("{$labelCol}36", 'USD/$');
        $sheet->setCellValue("{$totalCol}36", $totalUsd);
        $sheet->getStyle("{$totalCol}36")->getNumberFormat()->setFormatCode('"$"#,##0.00');

        $sheet->getStyle("{$labelCol}35:{$totalCol}36")->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'FFD966']],
        ]);

        // Border box around main daily table & monthly total
        $this->applyBorderBox($sheet, "B3:{$noteCol}34");
        $this->applyBorderBox($sheet, "{$labelCol}35:{$totalCol}36");

        // Monthly Total by Summary Group (Columns R..T)
        $sheet->setCellValue('R2', 'Monthly Total');
        $sheet->getStyle('R2:T2')->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'BDD7EE']],
        ]);

        $r = 3;
        foreach (self::SUMMARY_GROUPS as $label => $cats) {
            $sumKhr = $monthExpenses->whereIn('category', $cats)->sum('amount_khr');
            $sumUsd = $monthExpenses->whereIn('category', $cats)->sum('amount_usd');
            $sheet->setCellValue("R{$r}", $label);
            $sheet->setCellValue("S{$r}", $sumKhr);
            $sheet->setCellValue("T{$r}", $sumUsd);
            $sheet->getStyle("S{$r}")->getNumberFormat()->setFormatCode('"KHR" #,##0.00');
            $sheet->getStyle("T{$r}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
            $r++;
        }
        $sheet->setCellValue("R{$r}", 'Total');
        $sheet->setCellValue("S{$r}", $totalKhr);
        $sheet->setCellValue("T{$r}", $totalUsd);
        $sheet->getStyle("R{$r}:T{$r}")->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '92D050']],
        ]);
        $this->applyBorderBox($sheet, "R2:T{$r}");

        // Salary & Savings Block (Columns V..X)
        $salaryUsd = $monthSalaries->sum('amount_usd');
        $savingDepositUsd = $monthSavings->where('type', 'deposit')->sum('amount_usd');
        $savingWithdrawUsd = $monthSavings->where('type', 'withdraw')->sum('amount_usd');
        $netSavingUsd = $savingDepositUsd - $savingWithdrawUsd;

        $sheet->setCellValue('V2', 'Salary (USD)');
        $sheet->setCellValue('W2', 'Savings Net (USD)');
        $sheet->setCellValue('X2', 'Remaining (USD)');
        $sheet->getStyle('V2:X2')->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'A9D18E']],
        ]);

        $sheet->setCellValue('V3', $salaryUsd);
        $sheet->setCellValue('W3', $netSavingUsd);
        $sheet->setCellValue('X3', $salaryUsd - $totalUsd - $netSavingUsd);
        $sheet->getStyle('V3:X3')->getNumberFormat()->setFormatCode('"$"#,##0.00');
        $this->applyBorderBox($sheet, 'V2:X3');

        // Borrowings table (Columns V..X starting row 6)
        $sheet->setCellValue('V6', 'Borrowing / Lending');
        $sheet->getStyle('V6')->getFont()->setBold(true);
        $sheet->setCellValue('V7', 'Name');
        $sheet->setCellValue('W7', 'Type');
        $sheet->setCellValue('X7', 'Amount (USD)');
        $sheet->getStyle('V7:X7')->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'D9D9D9']],
        ]);

        $br = 8;
        foreach ($borrowings as $b) {
            $sheet->setCellValue("V{$br}", $b->person_name);
            $sheet->setCellValue("W{$br}", $b->direction === 'lent' ? 'Person owes me' : 'I owe them');
            $sheet->setCellValue("X{$br}", $b->amount_usd);
            $sheet->getStyle("X{$br}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
            $br++;
        }
        $lastBorrowRow = max(7, $br - 1);
        $this->applyBorderBox($sheet, "V7:X{$lastBorrowRow}");

        // Auto-size columns
        foreach (range('B', 'X') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
    }

    private function buildYearSheet($sheet, int $year): void
    {
        $isAll = $year === 0;
        $yearExpenses = $isAll ? Expense::all() : Expense::whereYear('date', $year)->get();
        $yearSalaries = $isAll ? Salary::all() : Salary::where('year', $year)->get();
        $yearSavings = $isAll ? Saving::all() : Saving::whereYear('date', $year)->get();

        $sheet->setCellValue('B2', $isAll ? 'All Years Expense Summary' : "Year {$year} Expense Summary");
        $sheet->getStyle('B2')->getFont()->setBold(true)->setSize(15);

        $sheet->setCellValue('B4', 'Month');
        $colIdx = 3;
        foreach (array_keys(self::SUMMARY_GROUPS) as $groupName) {
            $col = $this->colLetter($colIdx);
            $sheet->setCellValue("{$col}4", $groupName);
            $colIdx++;
        }
        $totalKhrCol = $this->colLetter($colIdx);
        $totalUsdCol = $this->colLetter($colIdx + 1);
        $salaryCol = $this->colLetter($colIdx + 2);
        $savingCol = $this->colLetter($colIdx + 3);

        $sheet->setCellValue("{$totalKhrCol}4", 'Total KHR');
        $sheet->setCellValue("{$totalUsdCol}4", 'Total USD');
        $sheet->setCellValue("{$salaryCol}4", 'Salary USD');
        $sheet->setCellValue("{$savingCol}4", 'Saving USD');

        $sheet->getStyle("B4:{$savingCol}4")->applyFromArray([
            'font' => ['bold' => true, 'color' => ['rgb' => 'FFFFFF']],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => '1E293B']],
        ]);

        for ($m = 1; $m <= 12; $m++) {
            $row = 4 + $m;
            $sheet->setCellValue("B{$row}", self::MONTH_NAMES[$m]);
            $mExp = $yearExpenses->filter(fn ($e) => (int) date('n', strtotime($e->date)) === $m);

            $c = 3;
            foreach (self::SUMMARY_GROUPS as $cats) {
                $col = $this->colLetter($c);
                $valUsd = round($mExp->whereIn('category', $cats)->sum('amount_usd'), 2);
                $sheet->setCellValue("{$col}{$row}", $valUsd);
                $sheet->getStyle("{$col}{$row}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
                $c++;
            }

            $mSal = $yearSalaries->where('month', $m)->sum('amount_usd');
            $mSav = $yearSavings->filter(fn ($s) => (int) date('n', strtotime($s->date)) === $m);
            $mSavNet = $mSav->where('type', 'deposit')->sum('amount_usd') - $mSav->where('type', 'withdraw')->sum('amount_usd');

            $sheet->setCellValue("{$totalKhrCol}{$row}", round($mExp->sum('amount_khr'), 2));
            $sheet->getStyle("{$totalKhrCol}{$row}")->getNumberFormat()->setFormatCode('"KHR" #,##0');
            $sheet->setCellValue("{$totalUsdCol}{$row}", round($mExp->sum('amount_usd'), 2));
            $sheet->getStyle("{$totalUsdCol}{$row}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
            $sheet->setCellValue("{$salaryCol}{$row}", round($mSal, 2));
            $sheet->getStyle("{$salaryCol}{$row}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
            $sheet->setCellValue("{$savingCol}{$row}", round($mSavNet, 2));
            $sheet->getStyle("{$savingCol}{$row}")->getNumberFormat()->setFormatCode('"$"#,##0.00');
        }

        // Grand Total row 17
        $sheet->setCellValue('B17', 'TOTAL');
        $sheet->setCellValue("{$totalKhrCol}17", round($yearExpenses->sum('amount_khr'), 2));
        $sheet->getStyle("{$totalKhrCol}17")->getNumberFormat()->setFormatCode('"KHR" #,##0');
        $sheet->setCellValue("{$totalUsdCol}17", round($yearExpenses->sum('amount_usd'), 2));
        $sheet->getStyle("{$totalUsdCol}17")->getNumberFormat()->setFormatCode('"$"#,##0.00');
        $sheet->setCellValue("{$salaryCol}17", round($yearSalaries->sum('amount_usd'), 2));
        $sheet->getStyle("{$salaryCol}17")->getNumberFormat()->setFormatCode('"$"#,##0.00');
        $yearSavNet = $yearSavings->where('type', 'deposit')->sum('amount_usd') - $yearSavings->where('type', 'withdraw')->sum('amount_usd');
        $sheet->setCellValue("{$savingCol}17", round($yearSavNet, 2));
        $sheet->getStyle("{$savingCol}17")->getNumberFormat()->setFormatCode('"$"#,##0.00');

        $sheet->getStyle("B17:{$savingCol}17")->applyFromArray([
            'font' => ['bold' => true],
            'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['rgb' => 'FFC000']],
        ]);
        $this->applyBorderBox($sheet, "B4:{$savingCol}17");

        foreach (range('B', $savingCol) as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
    }

    private function applyBorderBox($sheet, string $range): void
    {
        $sheet->getStyle($range)->applyFromArray([
            'borders' => [
                'allBorders' => [
                    'borderStyle' => Border::BORDER_THIN,
                    'color' => ['rgb' => '94A3B8'],
                ],
                'outline' => [
                    'borderStyle' => Border::BORDER_MEDIUM,
                    'color' => ['rgb' => '1E293B'],
                ],
            ],
        ]);
    }

    private function colLetter(int $index): string
    {
        $letter = '';
        while ($index > 0) {
            $temp = ($index - 1) % 26;
            $letter = chr(65 + $temp) . $letter;
            $index = (int) (($index - $temp - 1) / 26);
        }
        return $letter;
    }
}
