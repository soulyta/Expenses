import React, { useEffect, useState } from 'react';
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
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { BankOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api, formatKhr, formatUsd } from '../api/client';
import { formatT, Lang, translations } from '../i18n/translations';
import { SavingBucketSummary, SavingItem } from '../types/finance';

const { Title, Text } = Typography;

const SAVING_BUCKETS = [
  'Salary Saving',
  'Wallet Saving',
  'Invest',
  'Home / Family',
  'Emergency Fund',
];

export const SavingPage: React.FC<{ year: number; lang: Lang }> = ({ year, lang }) => {
  const t = translations[lang];
  const safeYear = year === 0 ? 2027 : year;
  const yearLabel = year === 0 ? t.all_years : String(year);
  const [items, setItems] = useState<SavingItem[]>([]);
  const [buckets, setBuckets] = useState<SavingBucketSummary[]>([]);
  const [totals, setTotals] = useState({ usd: 0, khr: 0 });
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchSavings = () => {
    setLoading(true);
    api
      .get('/savings', { params: { year } })
      .then((res) => {
        setItems(res.data.data);
        setBuckets(res.data.buckets);
        setTotals(res.data.totals);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSavings();
  }, [year]);

  const openCreate = () => {
    form.resetFields();
    form.setFieldsValue({
      date: dayjs(`${safeYear}-01-26`),
      bucket: 'Salary Saving',
      type: 'deposit',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      await api.post('/savings', {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
      });
      message.success('Saving record added');
      setModalOpen(false);
      fetchSavings();
    } catch {
      message.error('Failed to save. Make sure the Laravel backend (127.0.0.1:8000) is running.');
    }
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/savings/${id}`);
    message.success('Deleted');
    fetchSavings();
  };

  const columns = [
    { title: t.col_date, dataIndex: 'date', key: 'date' },
    { title: t.col_bucket, dataIndex: 'bucket', key: 'bucket', render: (b: string) => <Tag color="purple">{b}</Tag> },
    {
      title: t.col_type,
      dataIndex: 'type',
      key: 'type',
      render: (tp: string) => (
        <Tag color={tp === 'deposit' ? 'green' : 'volcano'}>
          {tp === 'deposit' ? t.status_deposit : t.status_withdraw}
        </Tag>
      ),
    },
    {
      title: t.col_amount_usd,
      dataIndex: 'amount_usd',
      key: 'amount_usd',
      render: (v: number, r: SavingItem) => (
        <span style={{ fontWeight: 700, color: r.type === 'deposit' ? '#059669' : '#e11d48' }}>
          {r.type === 'deposit' ? '+' : '-'}
          {formatUsd(v)}
        </span>
      ),
    },
    { title: t.col_goal, dataIndex: 'goal_name', key: 'goal_name' },
    { title: t.col_note, dataIndex: 'note', key: 'note' },
    {
      title: t.col_created,
      dataIndex: 'created_at',
      key: 'created_at',
      width: 125,
      render: (val?: string) =>
        val ? (
          <span
            style={{ fontSize: 12, color: 'var(--text-muted)' }}
            title={dayjs(val).format('YYYY-MM-DD HH:mm:ss')}
          >
            {dayjs(val).format('DD/MM/YY HH:mm')}
          </span>
        ) : (
          '-'
        ),
    },
    {
      title: t.col_action,
      key: 'action',
      render: (_: unknown, record: SavingItem) => (
        <Popconfirm title="Delete this record?" onConfirm={() => handleDelete(record.id)}>
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row justify="space-between" align="middle">
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            {formatT(t.saving_title, { year: yearLabel })}
          </Title>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            {t.add_saving}
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card className="kpi-card" style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff' }}>
            <Statistic
              title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>{formatT(t.total_saved, { year: yearLabel })}</span>}
              value={totals.usd}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#fff', fontWeight: 800 }}
            />
            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>{formatKhr(totals.khr)}</Text>
          </Card>
        </Col>
        {buckets.map((b) => (
          <Col xs={24} sm={12} md={6} key={b.bucket}>
            <Card className="kpi-card">
              <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
                <div>
                  <Text type="secondary">{b.bucket}</Text>
                  <Title level={4} style={{ margin: '4px 0' }}>
                    {formatUsd(b.balance_usd)}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {formatKhr(b.balance_khr)}
                  </Text>
                </div>
                <BankOutlined style={{ fontSize: 20, color: '#6366f1' }} />
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="chart-card">
        <Table rowKey="id" loading={loading} dataSource={items} columns={columns} pagination={{ pageSize: 10 }} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title={t.modal_add_saving}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText={t.btn_save}
        cancelText={t.btn_cancel}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="bucket" label="Saving Bucket" rules={[{ required: true }]}>
                <Select options={SAVING_BUCKETS.map((b) => ({ label: b, value: b }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="type" label="Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Deposit (+)', value: 'deposit' },
                    { label: 'Withdraw (-)', value: 'withdraw' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="amount_usd" label="Amount (USD)">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="amount_khr" label="Or Amount (KHR)">
                <InputNumber style={{ width: '100%' }} min={0} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="goal_name" label="Goal Name">
            <Input placeholder="e.g. 2027 Emergency & House Fund" />
          </Form.Item>
          <Form.Item name="note" label="Note">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};
