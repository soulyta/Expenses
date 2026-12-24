<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Support\CurrencyHelper;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ImportController extends Controller
{
    private const MONTH_MAP = [
        'january' => 1, 'february' => 2, 'march' => 3, 'april' => 4,
        'may' => 5, 'june' => 6, 'july' => 7, 'august' => 8,
        'september' => 9, 'october' => 10, 'november' => 11, 'december' => 12,
    ];

    private const VALID_CATEGORIES = [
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

    public function importExcel(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file' => 'required|file|mimes:xlsx,xls|max:10240',
            'year' => 'nullable|integer|min:2020|max:2100',
            'mode' => 'nullable|in:append,replace',
        ]);

        $year = (int) ($validated['year'] ?? 2027);
        $mode = $validated['mode'] ?? 'append';

        $spreadsheet = IOFactory::load($request->file('file')->getPathname());

        $importedCount = 0;
        $monthsProcessed = [];

        foreach ($spreadsheet->getAllSheets() as $sheet) {
            $sheetName = strtolower(trim($sheet->getTitle()));
            if (!isset(self::MONTH_MAP[$sheetName])) {
                continue;
            }

            $month = self::MONTH_MAP[$sheetName];

            // Try to detect year from B2 if present (e.g. "January 2027")
            $b2 = (string) $sheet->getCell('B2')->getValue();
            if (preg_match('/\b(20\d{2})\b/', $b2, $matches)) {
                $sheetYear = (int) $matches[1];
            } else {
                $sheetYear = $year;
            }

            // Map header columns in row 3
            $categoryCols = [];
            $noteCol = null;
            $highestColIndex = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::columnIndexFromString($sheet->getHighestColumn());

            for ($c = 1; $c <= $highestColIndex; $c++) {
                $colLetter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($c);
                $headerVal = trim((string) $sheet->getCell("{$colLetter}3")->getValue());
                if (in_array($headerVal, self::VALID_CATEGORIES, true)) {
                    $categoryCols[$colLetter] = $headerVal;
                } elseif (strcasecmp($headerVal, 'Notes') === 0 || strcasecmp($headerVal, 'Note') === 0) {
                    $noteCol = $colLetter;
                }
            }

            if (empty($categoryCols)) {
                continue;
            }

            if ($mode === 'replace') {
                Expense::whereYear('date', $sheetYear)
                    ->whereMonth('date', $month)
                    ->delete();
            }

            $daysInMonth = cal_days_in_month(CAL_GREGORIAN, $month, $sheetYear);

            for ($row = 4; $row <= 34; $row++) {
                $dayVal = (int) $sheet->getCell("B{$row}")->getValue();
                if ($dayVal < 1 || $dayVal > $daysInMonth) {
                    continue;
                }

                $dateStr = sprintf('%04d-%02d-%02d', $sheetYear, $month, $dayVal);
                $rowNote = $noteCol ? trim((string) $sheet->getCell("{$noteCol}{$row}")->getValue()) : '';

                foreach ($categoryCols as $colLetter => $categoryName) {
                    $raw = $sheet->getCell("{$colLetter}{$row}")->getCalculatedValue();
                    $amountKhr = is_numeric($raw) ? (float) $raw : 0.0;
                    if ($amountKhr <= 0) {
                        continue;
                    }

                    $amounts = CurrencyHelper::normalize($amountKhr, null);
                    Expense::create([
                        'date' => $dateStr,
                        'category' => $categoryName,
                        'amount_khr' => $amounts['khr'],
                        'amount_usd' => $amounts['usd'],
                        'payment_method' => 'Excel Import',
                        'note' => $rowNote !== '' ? $rowNote : null,
                    ]);
                    $importedCount++;
                }
            }

            $monthsProcessed[] = ucfirst($sheetName) . " {$sheetYear}";
        }

        return response()->json([
            'imported_count' => $importedCount,
            'months_processed' => $monthsProcessed,
        ]);
    }
}
