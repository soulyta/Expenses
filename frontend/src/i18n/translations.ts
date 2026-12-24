export type Lang = 'en' | 'km';

export const translations = {
  en: {
    // Nav
    nav_dashboard: '✨ Dashboard',
    nav_expenses: '🛍️ Expenses',
    nav_salary: '💰 Salary',
    nav_saving: '🐷 Saving',
    nav_schedule: '📅 Schedule',
    nav_borrowing: '🤝 Borrow & Lend',
    nav_export: '📥 Export Excel',
    download_xlsx: 'Download .xlsx',
    exchange_rate_note: '(1 USD = 4,050 KHR)',
    all_years: 'All',
    all_months: 'All',

    // Months
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],

    // Dashboard
    hero_badge: 'PERSONAL FINANCE HUB',
    hero_title: 'Welcome back! Here is your {month} {year} money overview',
    hero_subtitle: 'Track salary 💵, daily expenses 🍜, savings goals 🐷, and scheduled bills 📅 in one cute place.',
    download_month_excel: 'Download {month} Excel',
    full_year_excel: 'Full {year} Excel',
    kpi_income: 'Income (Salary)',
    kpi_outcome: 'Outcome (Expenses)',
    kpi_saving: 'Total Savings',
    kpi_savings_rate: 'Savings rate',
    kpi_of_income: 'of {year} income',
    kpi_balance: 'Net Balance',
    positive_cashflow: 'Positive cashflow',
    over_budget: 'Over budget',

    chart_line_year: '{year} Income, Outcome & Saving Trend',
    chart_line_daily: '{month} Daily Spending',
    chart_line_sub: 'Line chart overview (USD)',
    year_trend: 'Year Trend',
    daily: 'Daily',

    chart_bar_monthly: '{year} Monthly Income vs Outcome',
    chart_bar_category: '{month} Spending by Category',
    chart_bar_sub: 'Bar chart comparison (USD)',
    monthly: 'Monthly',
    categories: 'Categories',

    donut_income_outcome: 'Income & Outcome',
    donut_month_flow: '{month} {year} money flow',
    donut_year_flow: 'Full Year {year} money flow',
    donut_weekly_month: 'Weekly Spending ({month})',
    donut_weekly_month_sub: 'Week 1 to Week 5 in {month} {year}',
    donut_weekly_year: 'Weekly Spending ({year})',
    donut_weekly_year_sub: 'Week-of-month pattern across {year}',
    month_label: 'Month',
    year_label: 'Year',
    total_label: 'TOTAL',

    upcoming_schedule: 'Upcoming Money Schedule',
    manage_schedule: 'Manage Schedule',
    day_prefix: 'Day',

    // Expenses
    expenses_title: 'Daily Expenses ({year})',
    import_excel: 'Import Excel',
    export_month_excel: 'Export Month Excel',
    add_daily_expenses: 'Add Daily Expenses',
    filtered_total_usd: 'Filtered Total (USD)',
    filtered_total_khr: 'Filtered Total (KHR)',
    transactions: 'Transactions',
    all_categories: 'All Categories',
    search_placeholder: 'Search note or method...',
    col_date: 'Date',
    col_category: 'Category',
    col_amount_khr: 'Amount (KHR)',
    col_amount_usd: 'Amount (USD)',
    col_method: 'Method',
    col_note: 'Note',
    col_created: 'Created',
    col_actions: 'Actions',

    // Salary
    salary_title: 'Salary & Income ({year})',
    add_salary: 'Add Salary / Income',
    total_planned: 'Total {year} Planned',
    received_so_far: 'Received So Far',
    upcoming_pending: 'Upcoming / Pending',

    // Saving
    saving_title: 'Savings & Investments ({year})',
    add_saving: 'Add Deposit / Withdraw',
    total_saved: 'Total Saved ({year})',

    // Schedule
    schedule_title: 'Bills & Money Schedule ({year})',
    add_schedule: 'Add Schedule',
    monthly_schedule_list: 'Monthly Schedule List',
    calendar_view: 'Calendar View',
    bill: 'Bill',
    income: 'Income',
    saving: 'Saving',

    // Borrowing
    borrowing_title: 'Borrow & Lend Tracker',
    add_record: 'Add Record',
  },
  km: {
    // Nav
    nav_dashboard: '✨ ផ្ទាំងគ្រប់គ្រង',
    nav_expenses: '🛍️ ការចំណាយ',
    nav_salary: '💰 ប្រាក់ខែ',
    nav_saving: '🐷 ការសន្សំ',
    nav_schedule: '📅 កាលវិភាគ',
    nav_borrowing: '🤝 ខ្ចី និង ឱ្យខ្ចី',
    nav_export: '📥 ទាញយក Excel',
    download_xlsx: 'ទាញយក .xlsx',
    exchange_rate_note: '(1 USD = 4,050 ៛)',
    all_years: 'ទាំងអស់',
    all_months: 'ទាំងអស់',

    // Months
    months: [
      'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
      'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ',
    ],

    // Dashboard
    hero_badge: 'មជ្ឈមណ្ឌលគ្រប់គ្រងហិរញ្ញវត្ថុផ្ទាល់ខ្លួន',
    hero_title: 'សូមស្វាគមន៍! នេះជាទិដ្ឋភាពទូទៅនៃប្រាក់របស់អ្នកក្នុងខែ {month} {year}',
    hero_subtitle: 'តាមដានប្រាក់ខែ 💵 ចំណាយប្រចាំថ្ងៃ 🍜 គោលដៅសន្សំ 🐷 និងវិក្កយបត្រ 📅 នៅកន្លែងតែមួយ។',
    download_month_excel: 'ទាញយក Excel ខែ {month}',
    full_year_excel: 'Excel ពេញមួយឆ្នាំ {year}',
    kpi_income: 'ចំណូល (ប្រាក់ខែ)',
    kpi_outcome: 'ចំណាយសរុប',
    kpi_saving: 'ប្រាក់សន្សំសរុប',
    kpi_savings_rate: 'អត្រាសន្សំ',
    kpi_of_income: 'នៃចំណូលឆ្នាំ {year}',
    kpi_balance: 'សមតុល្យសុទ្ធ',
    positive_cashflow: 'សល់ប្រាក់វិជ្ជមាន',
    over_budget: 'ចំណាយលើសចំណូល',

    chart_line_year: 'និន្នាការចំណូល ចំណាយ និងសន្សំ {year}',
    chart_line_daily: 'ចំណាយប្រចាំថ្ងៃ ខែ {month}',
    chart_line_sub: 'ក្រាហ្វបន្ទាត់ (USD)',
    year_trend: 'ប្រចាំឆ្នាំ',
    daily: 'ប្រចាំថ្ងៃ',

    chart_bar_monthly: 'ចំណូល ធៀបនឹង ចំណាយប្រចាំខែ {year}',
    chart_bar_category: 'ចំណាយតាមប្រភេទ ខែ {month}',
    chart_bar_sub: 'ក្រាហ្វសសរ (USD)',
    monthly: 'ប្រចាំខែ',
    categories: 'តាមប្រភេទ',

    donut_income_outcome: 'ចំណូល និង ចំណាយ',
    donut_month_flow: 'លំហូរប្រាក់ ខែ {month} {year}',
    donut_year_flow: 'លំហូរប្រាក់ពេញឆ្នាំ {year}',
    donut_weekly_month: 'ចំណាយប្រចាំសប្តាហ៍ ({month})',
    donut_weekly_month_sub: 'សប្តាហ៍ទី 1 ដល់ទី 5 ខែ {month} {year}',
    donut_weekly_year: 'ចំណាយប្រចាំសប្តាហ៍ ({year})',
    donut_weekly_year_sub: 'គំរូចំណាយតាមសប្តាហ៍ក្នុងឆ្នាំ {year}',
    month_label: 'ខែ',
    year_label: 'ឆ្នាំ',
    total_label: 'សរុប',

    upcoming_schedule: 'កាលវិភាគហិរញ្ញវត្ថុជិតមកដល់',
    manage_schedule: 'គ្រប់គ្រងកាលវិភាគ',
    day_prefix: 'ថ្ងៃទី',

    // Expenses
    expenses_title: 'ការចំណាយប្រចាំថ្ងៃ ({year})',
    import_excel: 'នាំចូល Excel',
    export_month_excel: 'ទាញយក Excel ខែនេះ',
    add_daily_expenses: 'បន្ថែមចំណាយប្រចាំថ្ងៃ',
    filtered_total_usd: 'សរុបជាដុល្លារ (USD)',
    filtered_total_khr: 'សរុបជារៀល (KHR)',
    transactions: 'ចំនួនប្រតិបត្តិការ',
    all_categories: 'ប្រភេទទាំងអស់',
    search_placeholder: 'ស្វែងរកកំណត់ត្រា...',
    col_date: 'កាលបរិច្ឆេទ',
    col_category: 'ប្រភេទ',
    col_amount_khr: 'ទឹកប្រាក់ (រៀល)',
    col_amount_usd: 'ទឹកប្រាក់ (ដុល្លារ)',
    col_method: 'វិធីទូទាត់',
    col_note: 'កំណត់ចំណាំ',
    col_created: 'បានបង្កើត',
    col_actions: 'សកម្មភាព',

    // Salary
    salary_title: 'ប្រាក់ខែ និង ចំណូល ({year})',
    add_salary: 'បន្ថែមប្រាក់ខែ / ចំណូល',
    total_planned: 'សរុបគម្រោង {year}',
    received_so_far: 'បានទទួលរួច',
    upcoming_pending: 'រង់ចាំទទួល',

    // Saving
    saving_title: 'ការសន្សំ និង វិនិយោគ ({year})',
    add_saving: 'ដាក់ប្រាក់ / ដកប្រាក់សន្សំ',
    total_saved: 'សន្សំបានសរុប ({year})',

    // Schedule
    schedule_title: 'កាលវិភាគបង់ប្រាក់ និង វិក្កយបត្រ ({year})',
    add_schedule: 'បន្ថែមកាលវិភាគ',
    monthly_schedule_list: 'បញ្ជីកាលវិភាគប្រចាំខែ',
    calendar_view: 'ប្រតិទិន',
    bill: 'វិក្កយបត្រ',
    income: 'ចំណូល',
    saving: 'សន្សំ',

    // Borrowing
    borrowing_title: 'កំណត់ត្រាខ្ចី និង ឱ្យខ្ចីប្រាក់',
    add_record: 'បន្ថែមកំណត់ត្រា',
  },
} as const;

export function formatT(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [key, val]) => acc.replaceAll(`{${key}}`, String(val)),
    template
  );
}
