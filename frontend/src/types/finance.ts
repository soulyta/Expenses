export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

export interface MonthlySeriesItem {
  month: string;
  month_num: number;
  income_usd: number;
  expense_usd: number;
  saving_usd: number;
  balance_usd: number;
}

export interface DailySeriesItem {
  day: string;
  date: string;
  expense_usd: number;
  expense_khr: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount_usd: number;
  amount_khr: number;
  count: number;
}

export interface ScheduleItem {
  id: number;
  title: string;
  kind: 'expense' | 'income' | 'saving';
  category: string;
  amount_khr: number;
  amount_usd: number;
  due_day: number;
  due_end_day?: number | null;
  scheduled_date?: string | null;
  frequency: 'monthly' | 'weekly' | 'one-time';
  status: 'upcoming' | 'paid' | 'skipped';
  note?: string | null;
}

export interface DashboardData {
  year: number;
  month: number;
  kpis: {
    month_income_usd: number;
    month_income_khr: number;
    month_expense_usd: number;
    month_expense_khr: number;
    month_saving_usd: number;
    month_balance_usd: number;
    year_income_usd: number;
    year_expense_usd: number;
    year_saving_usd: number;
    year_balance_usd: number;
    savings_rate: number;
    lent_open_usd: number;
    borrowed_open_usd: number;
  };
  monthly_series: MonthlySeriesItem[];
  daily_series: DailySeriesItem[];
  income_outcome_donut: {
    month: DonutSlice[];
    year: DonutSlice[];
  };
  weekly_month_donut: DonutSlice[];
  weekly_year_donut: DonutSlice[];
  category_breakdown: CategoryBreakdownItem[];
  saving_buckets: { bucket: string; balance_usd: number }[];
  upcoming_schedules: ScheduleItem[];
}

export interface ExpenseItem {
  id: number;
  date: string;
  category: string;
  amount_khr: number;
  amount_usd: number;
  payment_method: string;
  note?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SalaryItem {
  id: number;
  year: number;
  month: number;
  pay_date: string;
  source: string;
  amount_usd: number;
  amount_khr: number;
  status: 'received' | 'pending';
  note?: string | null;
}

export interface SavingItem {
  id: number;
  date: string;
  bucket: string;
  type: 'deposit' | 'withdraw';
  amount_usd: number;
  amount_khr: number;
  goal_name?: string | null;
  note?: string | null;
  created_at?: string;
}

export interface SavingBucketSummary {
  bucket: string;
  balance_usd: number;
  balance_khr: number;
  deposits_usd: number;
  withdraws_usd: number;
}

export interface BorrowingItem {
  id: number;
  person_name: string;
  date: string;
  direction: 'lent' | 'borrowed';
  amount_khr: number;
  amount_usd: number;
  is_settled: boolean;
  note?: string | null;
}

export const EXPENSE_CATEGORIES = [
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

export const MONTH_OPTIONS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const EXCHANGE_RATE = 4050;
