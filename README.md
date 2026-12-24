# MoneyFlow 2027 — Personal Expense & Wealth Tracker

Personal finance web app built with **React + TypeScript + Ant Design + Tailwind CSS + Recharts** (frontend) and **Laravel 12 + SQLite + PhpSpreadsheet** (backend).

## Features
- **Dashboard**: KPI cards (Income, Outcome, Savings, Net Balance), Line chart, multi-color Bar chart with USD labels, 3 Donut charts (Income/Outcome, Weekly Spending in Month, Weekly Spending in Year), and Upcoming Schedule.
- **Daily Expenses**: Multi-category daily entry modal, KHR/USD auto-conversion (`4,050 KHR = 1 USD`), search/filter, creation timestamp, **Excel `.xlsx` export** (with border boxes), and **Excel `.xlsx` import**.
- **Salary, Saving, Schedule & Borrow/Lend**: Dedicated pages with calendar view and due-day range support.
- **Dark / Light Mode** & **English / Khmer (`ភាសាខ្មែរ`)** switcher, plus **All** year/month filters.

## Run Locally

### Backend (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php -d extension=pdo_sqlite -d extension=sqlite3 artisan key:generate
php -d extension=pdo_sqlite -d extension=sqlite3 artisan migrate --seed
php -d extension=pdo_sqlite -d extension=sqlite3 -d extension=gd -S 127.0.0.1:8000 -t public
```

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/`.
