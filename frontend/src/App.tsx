import React, { useEffect, useState } from 'react';
import {
  BankOutlined,
  CalendarOutlined,
  DashboardOutlined,
  DollarOutlined,
  FileExcelOutlined,
  MoonOutlined,
  SunOutlined,
  SwapOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { Button, ConfigProvider, Layout, Menu, Segmented, Select, Space, Switch, Typography, theme } from 'antd';
import { downloadExcelExport } from './api/client';
import { FireworksOverlay } from './components/FireworksOverlay';
import { SnowOverlay } from './components/SnowOverlay';
import { Lang, translations } from './i18n/translations';
import { BorrowingPage } from './pages/BorrowingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { SalaryPage } from './pages/SalaryPage';
import { SavingPage } from './pages/SavingPage';
import { SchedulePage } from './pages/SchedulePage';
import { MONTH_OPTIONS } from './types/finance';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export const App: React.FC = () => {
  const [activeKey, setActiveKey] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [year, setYear] = useState(2027);
  const [month, setMonth] = useState(1);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('moneyflow_theme') === 'dark';
  });
  const [lang, setLang] = useState<Lang>(() => {
    return localStorage.getItem('moneyflow_lang') === 'km' ? 'km' : 'en';
  });
  const [fireworksOn, setFireworksOn] = useState<boolean>(true);
  const [snowOn, setSnowOn] = useState<boolean>(true);

  useEffect(() => {
    localStorage.setItem('moneyflow_theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('moneyflow_lang', lang);
  }, [lang]);

  const t = translations[lang];
  const monthOptions = [
    { value: 0, label: t.all_months },
    ...MONTH_OPTIONS.map((m, idx) => ({
      value: m.value,
      label: t.months[idx] ?? m.label,
    })),
  ];

  const menuItems = [
    { key: 'dashboard', icon: <DashboardOutlined />, label: t.nav_dashboard },
    { key: 'expenses', icon: <WalletOutlined />, label: t.nav_expenses },
    { key: 'salary', icon: <DollarOutlined />, label: t.nav_salary },
    { key: 'saving', icon: <BankOutlined />, label: t.nav_saving },
    { key: 'schedule', icon: <CalendarOutlined />, label: t.nav_schedule },
    { key: 'borrowing', icon: <SwapOutlined />, label: t.nav_borrowing },
    { key: 'export', icon: <FileExcelOutlined />, label: t.nav_export },
  ];

  const handleMenuClick = ({ key }: { key: string }) => {
    if (key === 'export') {
      downloadExcelExport(year);
      return;
    }
    setActiveKey(key);
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 10,
          fontFamily: "'Inter', 'Noto Sans Khmer', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        },
      }}
    >
      <FireworksOverlay active={activeKey === 'dashboard' && month === 1 && fireworksOn} />
      <SnowOverlay active={activeKey === 'dashboard' && month === 12 && snowOn} />
      <Layout style={{ minHeight: '100vh' }}>
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          width={236}
          className="app-sider"
          breakpoint="lg"
        >
          <div
            style={{
              height: 68,
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'flex-start',
              paddingInline: collapsed ? 0 : 22,
              gap: 10,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #10b981, #6366f1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              M
            </div>
            {!collapsed && (
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 16, lineHeight: 1.1 }}>
                  MoneyFlow
                </div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>
                  {year === 0 ? t.all_years : year} Edition
                </div>
              </div>
            )}
          </div>

          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[activeKey]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ marginTop: 8 }}
          />
        </Sider>

        <Layout style={{ background: 'var(--app-bg)' }}>
          <Header
            style={{
              background: 'var(--surface-bg)',
              padding: '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border-subtle)',
              height: 64,
            }}
          >
            <Space>
              <Text strong style={{ fontSize: 15, color: 'var(--text-main)' }}>
                {menuItems.find((m) => m.key === activeKey)?.label}
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {t.exchange_rate_note}
              </Text>
              {month === 12 && (
                <Button
                  type={snowOn ? 'primary' : 'default'}
                  onClick={() => setSnowOn((prev) => !prev)}
                  style={
                    snowOn
                      ? {
                          background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
                          borderColor: 'transparent',
                          fontWeight: 600,
                        }
                      : undefined
                  }
                  title={snowOn ? 'Turn off Snow' : 'Turn on Snow'}
                >
                  ❄️ {snowOn ? 'ON' : 'OFF'}
                </Button>
              )}
            </Space>

            <Space wrap>
              <Segmented
                size="small"
                value={lang}
                onChange={(v) => setLang(v as Lang)}
                options={[
                  { label: '🇺🇸 EN', value: 'en' },
                  { label: '🇰🇭 ខ្មែរ', value: 'km' },
                ]}
              />
              <Switch
                checked={darkMode}
                onChange={setDarkMode}
                checkedChildren={<MoonOutlined />}
                unCheckedChildren={<SunOutlined />}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              />
              <Select
                value={year}
                onChange={setYear}
                options={[
                  { label: t.all_years, value: 0 },
                  { label: '2026', value: 2026 },
                  { label: '2027', value: 2027 },
                  { label: '2028', value: 2028 },
                ]}
                style={{ width: 100 }}
              />
              <Select
                value={month}
                onChange={setMonth}
                options={monthOptions}
                style={{ width: 130 }}
              />
              <Button
                type="primary"
                icon={<FileExcelOutlined />}
                onClick={() => downloadExcelExport(year)}
                style={{ background: '#10b981', borderColor: '#10b981' }}
              >
                {t.download_xlsx}
              </Button>
              {month === 1 && (
                <Button
                  type={fireworksOn ? 'primary' : 'default'}
                  onClick={() => setFireworksOn((prev) => !prev)}
                  style={
                    fireworksOn
                      ? {
                          background: 'linear-gradient(135deg, #f43f5e, #f59e0b)',
                          borderColor: 'transparent',
                          fontWeight: 600,
                        }
                      : undefined
                  }
                  title={fireworksOn ? 'Turn off Fireworks' : 'Turn on Fireworks'}
                >
                  🎆 {fireworksOn ? 'ON' : 'OFF'}
                </Button>
              )}
              {month === 12 && (
                <Button
                  type={snowOn ? 'primary' : 'default'}
                  onClick={() => setSnowOn((prev) => !prev)}
                  style={
                    snowOn
                      ? {
                          background: 'linear-gradient(135deg, #0ea5e9, #38bdf8)',
                          borderColor: 'transparent',
                          fontWeight: 600,
                        }
                      : undefined
                  }
                  title={snowOn ? 'Turn off Snow' : 'Turn on Snow'}
                >
                  ❄️ {snowOn ? 'ON' : 'OFF'}
                </Button>
              )}
            </Space>
          </Header>

          <Content style={{ padding: 24, maxWidth: 1440, width: '100%', margin: '0 auto' }}>
            {activeKey === 'dashboard' && (
              <DashboardPage
                year={year}
                month={month}
                lang={lang}
                onMonthChange={setMonth}
                onNavigate={setActiveKey}
              />
            )}
            {activeKey === 'expenses' && (
              <ExpensesPage year={year} month={month} lang={lang} onMonthChange={setMonth} />
            )}
            {activeKey === 'salary' && <SalaryPage year={year} lang={lang} />}
            {activeKey === 'saving' && <SavingPage year={year} lang={lang} />}
            {activeKey === 'schedule' && <SchedulePage year={year} month={month} lang={lang} />}
            {activeKey === 'borrowing' && <BorrowingPage lang={lang} />}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default App;
