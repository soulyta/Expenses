import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Radio,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  Upload,
} from 'antd';
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  InboxOutlined,
  PlusOutlined,
  SearchOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { api, downloadExcelExport, formatKhr, formatUsd } from '../api/client';
import { formatT, Lang, translations } from '../i18n/translations';
import { EXCHANGE_RATE, EXPENSE_CATEGORIES, ExpenseItem, MONTH_OPTIONS } from '../types/finance';

const { Title, Text } = Typography;

interface Props {
  year: number;
  month: number;
  lang: Lang;
  onMonthChange: (m: number) => void;
}

interface BulkRow {
  category: string;
  amount_khr: number | null;
  amount_usd: number | null;
  note: string;
}

const createEmptyBulkRows = (): BulkRow[] =>
  EXPENSE_CATEGORIES.map((category) => ({
    category,
    amount_khr: null,
    amount_usd: null,
    note: '',
  }));

export const ExpensesPage: React.FC<Props> = ({ year, month, lang, onMonthChange }) => {
  const t = translations[lang];
  const monthOptions = [
    { value: 0, label: t.all_months },
    ...MONTH_OPTIONS.map((m, idx) => ({
      value: m.value,
      label: t.months[idx] ?? m.label,
    })),
  ];
  const safeYear = year === 0 ? 2027 : year;
  const safeMonth = month === 0 ? 1 : month;
  const yearLabel = year === 0 ? t.all_years : String(year);
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [totals, setTotals] = useState({ khr: 0, usd: 0, count: 0 });
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  // Single-row edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseItem | null>(null);
  const [form] = Form.useForm();

  // Multi-category daily add modal
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkDate, setBulkDate] = useState<Dayjs>(() => dayjs(`${year === 0 ? 2027 : year}-${String(month === 0 ? 1 : month).padStart(2, '0')}-01`));
  const [bulkMethod, setBulkMethod] = useState<string>('Cash');
  const [bulkRows, setBulkRows] = useState<BulkRow[]>(createEmptyBulkRows);
  const [savingBulk, setSavingBulk] = useState(false);

  // Import Excel modal
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const fetchExpenses = () => {
    setLoading(true);
    api
      .get('/expenses', {
        params: { year, month, category, search: search || undefined },
      })
      .then((res) => {
        setItems(res.data.data);
        setTotals(res.data.totals);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchExpenses();
  }, [year, month, category, search]);

  const openCreate = () => {
    setBulkDate(dayjs(`${safeYear}-${String(safeMonth).padStart(2, '0')}-01`));
    setBulkMethod('Cash');
    setBulkRows(createEmptyBulkRows());
    setBulkModalOpen(true);
  };

  const openEdit = (record: ExpenseItem) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      date: dayjs(record.date),
    });
    setEditModalOpen(true);
  };

  const handleEditSave = async () => {
    if (!editing) return;
    const values = await form.validateFields();
    const payload = {
      ...values,
      date: values.date.format('YYYY-MM-DD'),
    };
    await api.put(`/expenses/${editing.id}`, payload);
    message.success('Expense updated');
    setEditModalOpen(false);
    fetchExpenses();
  };

  const updateBulkRow = (index: number, patch: Partial<BulkRow>) => {
    setBulkRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  };

  const bulkSummary = useMemo(() => {
    let khr = 0;
    let usd = 0;
    let filledCount = 0;

    for (const row of bulkRows) {
      const rKhr = row.amount_khr ?? 0;
      const rUsd = row.amount_usd ?? 0;
      if (rKhr > 0 || rUsd > 0) {
        filledCount++;
        const normalizedKhr = rKhr > 0 ? rKhr : rUsd * EXCHANGE_RATE;
        const normalizedUsd = rUsd > 0 ? rUsd : rKhr / EXCHANGE_RATE;
        khr += normalizedKhr;
        usd += normalizedUsd;
      }
    }
    return { khr, usd, filledCount };
  }, [bulkRows]);

  const handleBulkSave = async () => {
    const activeItems = bulkRows.filter((r) => (r.amount_khr ?? 0) > 0 || (r.amount_usd ?? 0) > 0);
    if (activeItems.length === 0) {
      message.warning('Enter an amount for at least one category.');
      return;
    }

    setSavingBulk(true);
    try {
      const res = await api.post('/expenses/bulk', {
        date: bulkDate.format('YYYY-MM-DD'),
        payment_method: bulkMethod,
        items: activeItems.map((r) => ({
          category: r.category,
          amount_khr: r.amount_khr ?? 0,
          amount_usd: r.amount_usd ?? 0,
          note: r.note || null,
        })),
      });
      message.success(`Saved ${res.data.count} expenses for ${bulkDate.format('YYYY-MM-DD')}`);
      setBulkModalOpen(false);
      fetchExpenses();
    } finally {
      setSavingBulk(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/expenses/${id}`);
    message.success('Expense deleted');
    fetchExpenses();
  };

  const handleImportExcel = async () => {
    if (!importFile) {
      message.warning('Please select an Excel (.xlsx) file first.');
      return;
    }
    setImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', importFile);
      formData.append('year', String(year));
      formData.append('mode', importMode);
      const res = await api.post('/import/excel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      message.success(
        `Imported ${res.data.imported_count} expenses (${(res.data.months_processed || []).join(', ')})`
      );
      setImportModalOpen(false);
      setImportFile(null);
      fetchExpenses();
    } catch {
      message.error('Failed to import Excel file. Please use the exported format.');
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      title: t.col_date,
      dataIndex: 'date',
      key: 'date',
      width: 120,
    },
    {
      title: t.col_category,
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => <Tag color="indigo">{cat}</Tag>,
    },
    {
      title: t.col_amount_khr,
      dataIndex: 'amount_khr',
      key: 'amount_khr',
      render: (v: number) => <span style={{ fontWeight: 600 }}>{formatKhr(v)}</span>,
    },
    {
      title: t.col_amount_usd,
      dataIndex: 'amount_usd',
      key: 'amount_usd',
      render: (v: number) => <span style={{ color: '#e11d48', fontWeight: 600 }}>{formatUsd(v)}</span>,
    },
    {
      title: t.col_method,
      dataIndex: 'payment_method',
      key: 'payment_method',
      render: (m: string) => <Tag>{m}</Tag>,
    },
    {
      title: t.col_note,
      dataIndex: 'note',
      key: 'note',
    },
    {
      title: t.col_created,
      dataIndex: 'created_at',
      key: 'created_at',
      width: 125,
      render: (val?: string) =>
        val ? (
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }} title={dayjs(val).format('YYYY-MM-DD HH:mm:ss')}>
            {dayjs(val).format('DD/MM/YY HH:mm')}
          </span>
        ) : (
          '-'
        ),
    },
    {
      title: t.col_actions,
      key: 'actions',
      width: 110,
      render: (_: unknown, record: ExpenseItem) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete this expense?" onConfirm={() => handleDelete(record.id)}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row justify="space-between" align="middle" gutter={[12, 12]}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            {formatT(t.expenses_title, { year: yearLabel })}
          </Title>
        </Col>
        <Col>
          <Space wrap>
            <Button icon={<UploadOutlined />} onClick={() => setImportModalOpen(true)}>
              {t.import_excel}
            </Button>
            <Button icon={<DownloadOutlined />} onClick={() => downloadExcelExport(year, month === 0 ? undefined : month)}>
              {t.export_month_excel}
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              {t.add_daily_expenses}
            </Button>
          </Space>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic title={t.filtered_total_usd} value={totals.usd} precision={2} prefix="$" />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic title={t.filtered_total_khr} value={totals.khr} precision={0} suffix="៛" />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic title={t.transactions} value={totals.count} />
          </Card>
        </Col>
      </Row>

      <Card className="chart-card">
        <Space wrap style={{ marginBottom: 16 }}>
          <Select value={month} onChange={onMonthChange} options={monthOptions} style={{ width: 140 }} />
          <Select
            value={category}
            onChange={setCategory}
            style={{ width: 160 }}
            options={[
              { label: t.all_categories, value: 'All' },
              ...EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c })),
            ]}
          />
          <Input
            placeholder={t.search_placeholder}
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{ width: 220 }}
          />
        </Space>

        <Table
          rowKey="id"
          loading={loading}
          dataSource={items}
          columns={columns}
          pagination={{ pageSize: 12 }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* Multi-Category Daily Add Modal */}
      <Modal
        title={t.modal_add_daily}
        open={bulkModalOpen}
        onOk={handleBulkSave}
        confirmLoading={savingBulk}
        onCancel={() => setBulkModalOpen(false)}
        okText={`${t.btn_save_all} (${bulkSummary.filledCount})`}
        cancelText={t.btn_cancel}
        width={760}
      >
        <Space direction="vertical" size={14} style={{ width: '100%' }}>
          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>
                Date
              </Text>
              <DatePicker
                value={bulkDate}
                onChange={(d) => d && setBulkDate(d)}
                style={{ width: '100%' }}
              />
            </Col>
            <Col xs={24} sm={12}>
              <Text strong style={{ display: 'block', marginBottom: 4 }}>
                Default Payment Method
              </Text>
              <Select
                value={bulkMethod}
                onChange={setBulkMethod}
                style={{ width: '100%' }}
                options={[
                  { label: 'Cash', value: 'Cash' },
                  { label: 'ABA', value: 'ABA' },
                  { label: 'Wing / ACLEDA', value: 'Wing / ACLEDA' },
                  { label: 'Card', value: 'Card' },
                ]}
              />
            </Col>
          </Row>

          <div
            style={{
              maxHeight: 400,
              overflowY: 'auto',
              border: '1px solid var(--border-subtle)',
              borderRadius: 10,
              padding: '8px 12px',
              background: 'var(--surface-sub)',
            }}
          >
            <Row gutter={8} style={{ paddingBottom: 6, borderBottom: '1px solid var(--border-subtle)', fontWeight: 600, fontSize: 12, color: 'var(--text-muted)' }}>
              <Col span={6}>Category</Col>
              <Col span={6}>Amount (KHR)</Col>
              <Col span={5}>Or USD ($)</Col>
              <Col span={7}>Note</Col>
            </Row>
            {bulkRows.map((row, idx) => (
              <Row
                key={row.category}
                gutter={8}
                align="middle"
                style={{ padding: '6px 0', borderBottom: idx < bulkRows.length - 1 ? '1px solid #f1f5f9' : 'none' }}
              >
                <Col span={6}>
                  <Tag color={(row.amount_khr ?? 0) > 0 || (row.amount_usd ?? 0) > 0 ? 'indigo' : 'default'}>
                    {row.category}
                  </Tag>
                </Col>
                <Col span={6}>
                  <InputNumber
                    size="small"
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="KHR"
                    value={row.amount_khr}
                    onChange={(v) => updateBulkRow(idx, { amount_khr: v, amount_usd: null })}
                  />
                </Col>
                <Col span={5}>
                  <InputNumber
                    size="small"
                    min={0}
                    step={0.5}
                    style={{ width: '100%' }}
                    placeholder="$"
                    value={row.amount_usd}
                    onChange={(v) => updateBulkRow(idx, { amount_usd: v, amount_khr: null })}
                  />
                </Col>
                <Col span={7}>
                  <Input
                    size="small"
                    placeholder="Optional note"
                    value={row.note}
                    onChange={(e) => updateBulkRow(idx, { note: e.target.value })}
                  />
                </Col>
              </Row>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--highlight-bg)',
              padding: '10px 14px',
              borderRadius: 10,
            }}
          >
            <Text strong>
              {t.day_total} ({bulkSummary.filledCount} {t.categories_count}):
            </Text>
            <Space size={16}>
              <Text strong style={{ color: '#4f46e5' }}>
                {formatKhr(bulkSummary.khr)}
              </Text>
              <Text strong style={{ color: '#e11d48' }}>
                {formatUsd(bulkSummary.usd)}
              </Text>
            </Space>
          </div>
        </Space>
      </Modal>

      {/* Import Excel Modal */}
      <Modal
        title={t.modal_import_excel}
        open={importModalOpen}
        onOk={handleImportExcel}
        confirmLoading={importing}
        onCancel={() => {
          setImportModalOpen(false);
          setImportFile(null);
        }}
        okText={t.import_now}
        cancelText={t.btn_cancel}
        width={540}
      >
        <Space direction="vertical" size={14} style={{ width: '100%' }}>
          <div
            style={{
              background: 'var(--highlight-bg)',
              padding: '10px 14px',
              borderRadius: 10,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 13 }}>
              Download the Excel format, fill in KHR amounts, and upload here.
            </Text>
            <Button size="small" icon={<DownloadOutlined />} onClick={() => downloadExcelExport(year, month === 0 ? undefined : month)}>
              Get Format
            </Button>
          </div>

          <div>
            <Text strong style={{ display: 'block', marginBottom: 6 }}>
              Import Mode
            </Text>
            <Radio.Group value={importMode} onChange={(e) => setImportMode(e.target.value)}>
              <Radio value="append">Append to existing expenses</Radio>
              <Radio value="replace">Replace month data</Radio>
            </Radio.Group>
          </div>

          <Upload.Dragger
            accept=".xlsx,.xls"
            maxCount={1}
            beforeUpload={(file) => {
              setImportFile(file);
              return false;
            }}
            onRemove={() => setImportFile(null)}
            fileList={importFile ? [{ uid: '-1', name: importFile.name, status: 'done' }] : []}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">Click or drag your .xlsx file here</p>
            <p className="ant-upload-hint">Supports monthly sheets (January–December) in the MoneyFlow format</p>
          </Upload.Dragger>
        </Space>
      </Modal>

      {/* Single-Row Edit Modal */}
      <Modal
        title={t.modal_edit_expense}
        open={editModalOpen}
        onOk={handleEditSave}
        onCancel={() => setEditModalOpen(false)}
        okText={t.btn_save}
        cancelText={t.btn_cancel}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select options={EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c }))} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="amount_khr" label="Amount (KHR)">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="amount_usd" label="Or Amount (USD)">
                <InputNumber style={{ width: '100%' }} min={0} step={0.5} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="payment_method" label="Payment Method">
            <Select
              options={[
                { label: 'Cash', value: 'Cash' },
                { label: 'ABA', value: 'ABA' },
                { label: 'Wing / ACLEDA', value: 'Wing / ACLEDA' },
                { label: 'Card', value: 'Card' },
              ]}
            />
          </Form.Item>
          <Form.Item name="note" label="Note">
            <Input placeholder="Optional details" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};
