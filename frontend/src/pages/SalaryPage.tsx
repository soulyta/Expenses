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
import { CheckCircleOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api, formatKhr, formatUsd } from '../api/client';
import { formatT, Lang, translations } from '../i18n/translations';
import { MONTH_OPTIONS, SalaryItem } from '../types/finance';

const { Title } = Typography;

export const SalaryPage: React.FC<{ year: number; lang: Lang }> = ({ year, lang }) => {
  const t = translations[lang];
  const safeYear = year === 0 ? 2027 : year;
  const yearLabel = year === 0 ? t.all_years : String(year);
  const [items, setItems] = useState<SalaryItem[]>([]);
  const [totals, setTotals] = useState({ usd: 0, khr: 0, received_usd: 0, pending_usd: 0 });
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SalaryItem | null>(null);
  const [form] = Form.useForm();

  const fetchSalaries = () => {
    setLoading(true);
    api
      .get('/salaries', { params: { year } })
      .then((res) => {
        setItems(res.data.data);
        setTotals(res.data.totals);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSalaries();
  }, [year]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      year: safeYear,
      month: 1,
      pay_date: dayjs(`${safeYear}-01-25`),
      source: 'Main Salary',
      status: 'received',
    });
    setModalOpen(true);
  };

  const openEdit = (record: SalaryItem) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      pay_date: dayjs(record.pay_date),
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    const payload = {
      ...values,
      year: values.pay_date.year(),
      pay_date: values.pay_date.format('YYYY-MM-DD'),
    };
    if (editing) {
      await api.put(`/salaries/${editing.id}`, payload);
      message.success('Salary updated');
    } else {
      await api.post('/salaries', payload);
      message.success('Salary added');
    }
    setModalOpen(false);
    fetchSalaries();
  };

  const markReceived = async (record: SalaryItem) => {
    await api.put(`/salaries/${record.id}`, { status: 'received' });
    message.success('Marked as received');
    fetchSalaries();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/salaries/${id}`);
    message.success('Deleted');
    fetchSalaries();
  };

  const columns = [
    {
      title: t.month_label,
      dataIndex: 'month',
      key: 'month',
      render: (m: number) => t.months[m - 1] ?? m,
    },
    { title: t.col_pay_date, dataIndex: 'pay_date', key: 'pay_date' },
    { title: t.col_source, dataIndex: 'source', key: 'source', render: (s: string) => <Tag color="blue">{s}</Tag> },
    {
      title: t.col_amount_usd,
      dataIndex: 'amount_usd',
      key: 'amount_usd',
      render: (v: number) => <span style={{ color: '#059669', fontWeight: 700 }}>{formatUsd(v)}</span>,
    },
    {
      title: t.col_amount_khr,
      dataIndex: 'amount_khr',
      key: 'amount_khr',
      render: (v: number) => formatKhr(v),
    },
    {
      title: t.col_status,
      dataIndex: 'status',
      key: 'status',
      render: (st: string) => (
        <Tag color={st === 'received' ? 'green' : 'gold'}>
          {st === 'received' ? t.status_received : t.status_pending}
        </Tag>
      ),
    },
    { title: t.col_note, dataIndex: 'note', key: 'note' },
    {
      title: t.col_actions,
      key: 'actions',
      render: (_: unknown, record: SalaryItem) => (
        <Space>
          {record.status !== 'received' && (
            <Button
              type="text"
              style={{ color: '#10b981' }}
              icon={<CheckCircleOutlined />}
              onClick={() => markReceived(record)}
              title="Mark Received"
            />
          )}
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm title="Delete this salary?" onConfirm={() => handleDelete(record.id)}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row justify="space-between" align="middle">
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            {formatT(t.salary_title, { year: yearLabel })}
          </Title>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            {t.add_salary}
          </Button>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic title={formatT(t.total_planned, { year: yearLabel })} value={totals.usd} precision={2} prefix="$" />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic
              title={t.received_so_far}
              value={totals.received_usd}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#059669' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="kpi-card">
            <Statistic
              title={t.upcoming_pending}
              value={totals.pending_usd}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#d97706' }}
            />
          </Card>
        </Col>
      </Row>

      <Card className="chart-card">
        <Table rowKey="id" loading={loading} dataSource={items} columns={columns} pagination={false} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title={editing ? t.modal_edit_salary : t.modal_add_salary}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        okText={t.btn_save}
        cancelText={t.btn_cancel}
      >
        <Form form={form} layout="vertical">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="month" label="Month" rules={[{ required: true }]}>
                <Select options={MONTH_OPTIONS} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="pay_date" label="Pay Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="source" label="Income Source" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'Main Salary', value: 'Main Salary' },
                { label: 'Freelance / Bonus', value: 'Freelance / Bonus' },
                { label: 'Other Income', value: 'Other Income' },
              ]}
            />
          </Form.Item>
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
          <Form.Item name="status" label="Status">
            <Select
              options={[
                { label: 'Received', value: 'received' },
                { label: 'Pending', value: 'pending' },
              ]}
            />
          </Form.Item>
          <Form.Item name="note" label="Note">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};
