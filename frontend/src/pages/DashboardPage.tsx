import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Empty,
  List,
  Row,
  Segmented,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  BankOutlined,
  CalendarOutlined,
  DownloadOutlined,
  DollarOutlined,
  RiseOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api, downloadExcelExport, formatKhr, formatUsd } from '../api/client';
import { formatT, Lang, translations } from '../i18n/translations';
import { DashboardData, DonutSlice, MONTH_OPTIONS } from '../types/finance';

const { Title, Text } = Typography;

const CATEGORY_BAR_COLORS = [
  '#6366f1',
  '#10b981',
  '#f43f5e',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#3b82f6',
  '#84cc16',
  '#f97316',
  '#a855f7',
];

interface Props {
  year: number;
  month: number;
  lang: Lang;
  onMonthChange: (m: number) => void;
  onNavigate: (key: string) => void;
}

const DonutCard: React.FC<{
  title: string;
  subtitle?: string;
  totalLabel: string;
  data: DonutSlice[];
  extra?: React.ReactNode;
}> = ({ title, subtitle, totalLabel, data, extra }) => {
  const nonZero = data.filter((d) => d.value > 0);
  const total = nonZero.reduce((acc, item) => acc + item.value, 0);

  return (
    <Card
      className="chart-card"
      title={
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{title}</div>
          {subtitle && (
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              {subtitle}
            </Text>
          )}
        </div>
      }
      extra={extra}
      styles={{ body: { paddingTop: 8 } }}
    >
      {nonZero.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data for this period" />
      ) : (
        <div style={{ height: 270, position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="46%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
              >
                {nonZero.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                formatter={(val) => formatUsd(Number(val))}
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
              />
              <Legend verticalAlign="bottom" height={42} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
          <div
            style={{
              position: 'absolute',
              top: '40%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{totalLabel}</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-main)' }}>{formatUsd(total)}</div>
          </div>
        </div>
      )}
    </Card>
  );
};

export const DashboardPage: React.FC<Props> = ({ year, month, lang, onMonthChange, onNavigate }) => {
  const t = translations[lang];
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lineMode, setLineMode] = useState<'monthly' | 'daily'>('monthly');
  const [barMode, setBarMode] = useState<'cashflow' | 'category'>('cashflow');
  const [incomeDonutScope, setIncomeDonutScope] = useState<'month' | 'year'>('month');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<DashboardData>('/dashboard', { params: { year, month } })
      .then((res) => {
        if (active) setData(res.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [year, month]);

  const monthOptions = [
    { value: 0, label: t.all_months },
    ...MONTH_OPTIONS.map((m, idx) => ({
      value: m.value,
      label: t.months[idx] ?? m.label,
    })),
  ];
  const monthLabel = month === 0 ? t.all_months : (t.months[month - 1] ?? 'January');
  const yearLabel = year === 0 ? t.all_years : String(year);

  if (loading && !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
        <Spin size="large" />
      </div>
    );
  }

  const kpis = data?.kpis;

  return (
    <Space direction="vertical" size={20} style={{ width: '100%' }}>
      {/* Hero Banner */}
      <div className="gradient-banner">
        <Row align="middle" justify="space-between" gutter={[16, 16]}>
          <Col xs={24} md={14}>
            <Tag color="geekblue" style={{ marginBottom: 8, borderRadius: 999 }}>
              ✨ {yearLabel} {t.hero_badge} {month === 1 ? '🎆' : month === 12 ? '❄️' : '💫'}
            </Tag>
            <Title level={3} style={{ color: '#fff', margin: 0 }}>
              👋 {formatT(t.hero_title, { month: monthLabel, year: yearLabel })} 💰
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.82)' }}>
              {t.hero_subtitle}
            </Text>
          </Col>
          <Col xs={24} md={10} style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
            <Select
              value={month}
              onChange={onMonthChange}
              options={monthOptions}
              style={{ width: 145 }}
              size="large"
            />
            <Button
              type="primary"
              size="large"
              icon={<DownloadOutlined />}
              onClick={() => downloadExcelExport(year, month === 0 ? undefined : month)}
              style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 600 }}
            >
              {formatT(t.download_month_excel, { month: monthLabel })}
            </Button>
            <Button
              size="large"
              icon={<DownloadOutlined />}
              onClick={() => downloadExcelExport(year)}
              style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}
            >
              {formatT(t.full_year_excel, { year: yearLabel })}
            </Button>
          </Col>
        </Row>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  💵 {monthLabel} {t.kpi_income}
                </Text>
                <Title level={3} style={{ margin: '6px 0 2px', color: '#059669' }}>
                  {formatUsd(kpis?.month_income_usd ?? 0)}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {formatKhr(kpis?.month_income_khr ?? 0)}
                </Text>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-2xl shadow-sm">
                💰
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  🛍️ {monthLabel} {t.kpi_outcome}
                </Text>
                <Title level={3} style={{ margin: '6px 0 2px', color: '#e11d48' }}>
                  {formatUsd(kpis?.month_expense_usd ?? 0)}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {formatKhr(kpis?.month_expense_khr ?? 0)}
                </Text>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-2xl shadow-sm">
                💸
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  🐷 {yearLabel} {t.kpi_saving}
                </Text>
                <Title level={3} style={{ margin: '6px 0 2px', color: '#4f46e5' }}>
                  {formatUsd(kpis?.year_saving_usd ?? 0)}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  ✨ {t.kpi_savings_rate}: <strong>{kpis?.savings_rate ?? 0}%</strong> {formatT(t.kpi_of_income, { year: yearLabel })}
                </Text>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-2xl shadow-sm">
                🏦
              </div>
            </Space>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card className="kpi-card">
            <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div>
                <Text type="secondary" style={{ fontSize: 13 }}>
                  💎 {monthLabel} {t.kpi_balance}
                </Text>
                <Title
                  level={3}
                  style={{
                    margin: '6px 0 2px',
                    color: (kpis?.month_balance_usd ?? 0) >= 0 ? '#0284c7' : '#e11d48',
                  }}
                >
                  {formatUsd(kpis?.month_balance_usd ?? 0)}
                </Title>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {(kpis?.month_balance_usd ?? 0) >= 0 ? (
                    <span style={{ color: '#10b981' }}>
                      🚀 {t.positive_cashflow}
                    </span>
                  ) : (
                    <span style={{ color: '#f43f5e' }}>
                      ⚠️ {t.over_budget}
                    </span>
                  )}
                </Text>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 flex items-center justify-center text-2xl shadow-sm">
                {(kpis?.month_balance_usd ?? 0) >= 0 ? '🌈' : '🧸'}
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Line Chart & Bar Chart */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            className="chart-card"
            title={
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  📈 {lineMode === 'monthly' ? formatT(t.chart_line_year, { year: yearLabel }) : formatT(t.chart_line_daily, { month: monthLabel })}
                </div>
                <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
                  {t.chart_line_sub}
                </Text>
              </div>
            }
            extra={
              <Segmented
                size="small"
                value={lineMode}
                onChange={(v) => setLineMode(v as 'monthly' | 'daily')}
                options={[
                  { label: t.year_trend, value: 'monthly' },
                  { label: t.daily, value: 'daily' },
                ]}
              />
            }
          >
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                {lineMode === 'monthly' ? (
                  <LineChart data={data?.monthly_series ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val) => formatUsd(Number(val))}
                      contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="income_usd"
                      name="Income"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense_usd"
                      name="Outcome"
                      stroke="#f43f5e"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="saving_usd"
                      name="Saving"
                      stroke="#6366f1"
                      strokeWidth={2.5}
                      strokeDasharray="5 5"
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                ) : (
                  <LineChart data={data?.daily_series ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val) => formatUsd(Number(val))}
                      labelFormatter={(l) => `${monthLabel} Day ${l}`}
                      contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="expense_usd"
                      name="Daily Spending"
                      stroke="#6366f1"
                      strokeWidth={3}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            className="chart-card"
            title={
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  📊 {barMode === 'cashflow' ? formatT(t.chart_bar_monthly, { year: yearLabel }) : formatT(t.chart_bar_category, { month: monthLabel })}
                </div>
                <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
                  {t.chart_bar_sub}
                </Text>
              </div>
            }
            extra={
              <Segmented
                size="small"
                value={barMode}
                onChange={(v) => setBarMode(v as 'cashflow' | 'category')}
                options={[
                  { label: t.monthly, value: 'cashflow' },
                  { label: t.categories, value: 'category' },
                ]}
              />
            }
          >
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                {barMode === 'cashflow' ? (
                  <BarChart data={data?.monthly_series ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val) => formatUsd(Number(val))}
                      contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                    />
                    <Legend />
                    <Bar dataKey="income_usd" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expense_usd" name="Outcome" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="saving_usd" name="Saving" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                ) : (
                  <BarChart
                    data={data?.category_breakdown ?? []}
                    margin={{ top: 24, right: 12, left: 0, bottom: 24 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="category"
                      stroke="#64748b"
                      fontSize={11}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `$${v}`} />
                    <Tooltip
                      formatter={(val) => formatUsd(Number(val))}
                      contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}
                    />
                    <Bar dataKey="amount_usd" name="Spent (USD)" radius={[8, 8, 0, 0]}>
                      {(data?.category_breakdown ?? []).map((_, idx) => (
                        <Cell key={idx} fill={CATEGORY_BAR_COLORS[idx % CATEGORY_BAR_COLORS.length]} />
                      ))}
                      <LabelList
                        dataKey="amount_usd"
                        position="top"
                        formatter={(val) => `$${Number(val).toFixed(1)}`}
                        style={{ fill: 'var(--text-main)', fontSize: 11, fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Three Donut Charts: Income/Outcome, Week Spending in Month, Week Spending in Year */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <DonutCard
            title={`🍩 ${t.donut_income_outcome}`}
            subtitle={incomeDonutScope === 'month' ? formatT(t.donut_month_flow, { month: monthLabel, year: yearLabel }) : formatT(t.donut_year_flow, { year: yearLabel })}
            totalLabel={t.total_label}
            data={
              incomeDonutScope === 'month'
                ? data?.income_outcome_donut.month ?? []
                : data?.income_outcome_donut.year ?? []
            }
            extra={
              <Segmented
                size="small"
                value={incomeDonutScope}
                onChange={(v) => setIncomeDonutScope(v as 'month' | 'year')}
                options={[
                  { label: t.month_label, value: 'month' },
                  { label: t.year_label, value: 'year' },
                ]}
              />
            }
          />
        </Col>

        <Col xs={24} md={8}>
          <DonutCard
            title={`📅 ${formatT(t.donut_weekly_month, { month: monthLabel })}`}
            subtitle={formatT(t.donut_weekly_month_sub, { month: monthLabel, year: yearLabel })}
            totalLabel={t.total_label}
            data={data?.weekly_month_donut ?? []}
          />
        </Col>

        <Col xs={24} md={8}>
          <DonutCard
            title={`🗓️ ${formatT(t.donut_weekly_year, { year: yearLabel })}`}
            subtitle={formatT(t.donut_weekly_year_sub, { year: yearLabel })}
            totalLabel={t.total_label}
            data={data?.weekly_year_donut ?? []}
          />
        </Col>
      </Row>

      {/* Upcoming Schedule Widget */}
      <Card
        className="chart-card"
        title={
          <Space>
            <span>⏰ {t.upcoming_schedule}</span>
          </Space>
        }
        extra={
          <Button type="link" onClick={() => onNavigate('schedule')}>
            {t.manage_schedule}
          </Button>
        }
      >
        <List
          grid={{ gutter: 16, xs: 1, sm: 2, lg: 3 }}
          dataSource={data?.upcoming_schedules ?? []}
          renderItem={(item) => (
            <List.Item>
              <Card size="small" style={{ borderRadius: 12, background: 'var(--surface-sub)' }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <Text strong>
                      {item.kind === 'income' ? '💵 ' : item.kind === 'saving' ? '🐷 ' : '🧾 '}
                      {item.title}
                    </Text>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {t.day_prefix} {item.due_end_day && item.due_end_day > item.due_day ? `${item.due_day}–${item.due_end_day}` : item.due_day} • {item.category}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: item.kind === 'income' ? '#10b981' : 'var(--text-main)' }}>
                      {formatUsd(item.amount_usd)}
                    </div>
                    <Tag
                      color={item.status === 'paid' ? 'green' : item.status === 'upcoming' ? 'gold' : 'default'}
                      style={{ marginRight: 0, marginTop: 4 }}
                    >
                      {item.status.toUpperCase()}
                    </Tag>
                  </div>
                </Space>
              </Card>
            </List.Item>
          )}
        />
      </Card>
    </Space>
  );
};
