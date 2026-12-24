<?php

namespace App\Support;

class CurrencyHelper
{
    public const RATE_KHR_PER_USD = 4050.0;

    /**
     * Normalize KHR and USD amounts from a request payload.
     *
     * @return array{khr: float, usd: float}
     */
    public static function normalize(?float $khr, ?float $usd): array
    {
        $khrVal = $khr ?? 0.0;
        $usdVal = $usd ?? 0.0;

        if ($khrVal > 0 && $usdVal <= 0) {
            $usdVal = round($khrVal / self::RATE_KHR_PER_USD, 2);
        } elseif ($usdVal > 0 && $khrVal <= 0) {
            $khrVal = round($usdVal * self::RATE_KHR_PER_USD, 2);
        }

        return [
            'khr' => round($khrVal, 2),
            'usd' => round($usdVal, 2),
        ];
    }
}
