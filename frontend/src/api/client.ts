import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function formatUsd(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val || 0);
}

export function formatKhr(val: number): string {
  return `${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(val || 0)} ៛`;
}

export function downloadExcelExport(year: number, month?: number): void {
  const params = new URLSearchParams({ year: String(year) });
  if (month) {
    params.set('month', String(month));
  }
  window.open(`/api/export/excel?${params.toString()}`, '_blank');
}
