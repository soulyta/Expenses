import React, { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Calendar,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import { CheckOutlined, DeleteOutlined, PlusOutlined, UndoOutlined } from '@ant-design/icons';
import dayjs, { Dayjs } from 'dayjs';
import { api, formatUsd } from '../api/client';
import { formatT, Lang, translations } from '../i18n/translations';
import { EXPENSE_CATEGORIES, ScheduleItem } from '../types/finance';

const { Title, Text } = Typography;

export const SchedulePage: React.FC<{ year: number; month: number; lang: Lang }> = ({ year, month, lang }) => {
  const t = translations[lang];
  const safeYear = year === 0 ? 2027 : year;
  const yearLabel = year === 0 ? t.all_years : String(year);
  const [items, setItems] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchSchedules = () => {
    setLoading(true);
    api
      .get('/schedules')
      .then((res) => setItems(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleCreate = async () => {
    const values = await form.validateFields();
    await api.post('/schedules', values);
    message.success('Schedule added');
    setModalOpen(false);
    fetchSchedules();
  };

  const toggleStatus = async (item: ScheduleItem) => {
    const next = item.status === 'paid' ? 'upcoming' : 'paid';
    await api.put(`/schedules/${item.id}`, { status: next });
    message.success(`Marked as ${next}`);
    fetchSchedules();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/schedules/${id}`);
    message.success('Schedule deleted');
    fetchSchedules();
  };

  const cellRender = (current: Dayjs) => {
    if (current.month() + 1 !== month && current.year() !== year) {
      return null;
    }
    const day = current.date();
    const dayItems = items.filter((s) => {
      if (s.due_end_day && s.due_end_day >= s.due_day) {
        return day >= s.due_day && day <= s.due_end_day;
      }
      return s.due_day === day;
    });
    if (dayItems.length === 0) return null;

    const tooltipTitle = (
      <div>
        {dayItems.map((item) => (
          <div key={item.id}>
            • {item.title} ({formatUsd(item.amount_usd)})
          </div>
        ))}
      </div>
    );

    return (
      <Tooltip title={tooltipTitle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 3,
            marginTop: 2,
            flexWrap: 'wrap',
          }}
        >
          {dayItems.map((item) => (
            <Badge
              key={item.id}
              status={
                item.kind === 'income'
                  ? 'success'
                  : item.kind === 'saving'
                  ? 'processing'
                  : 'warning'
              }
            />
          ))}
        </div>
      </Tooltip>
    );
  };

  const columns = [
    {
      title: t.col_day,
      dataIndex: 'due_day',
      key: 'due_day',
      width: 82,
      render: (d: number, r: ScheduleItem) => (
        <Tag color="geekblue">
          {r.due_end_day && r.due_end_day > d ? `D${d}–${r.due_end_day}` : `D${d}`}
        </Tag>
      ),
    },
    {
      title: t.col_schedule,
      dataIndex: 'title',
      key: 'title',
      render: (titleText: string, r: ScheduleItem) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{titleText}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.category}
          </Text>
        </div>
      ),
    },
    {
      title: t.col_type,
      dataIndex: 'kind',
      key: 'kind',
      width: 90,
      render: (k: string) => (
        <Tag color={k === 'income' ? 'green' : k === 'saving' ? 'purple' : 'red'}>
          {k === 'income' ? t.income : k === 'saving' ? t.saving : t.bill}
        </Tag>
      ),
    },
    {
      title: t.col_amount,
      dataIndex: 'amount_usd',
      key: 'amount_usd',
      width: 95,
      render: (v: number) => <span style={{ fontWeight: 600 }}>{formatUsd(v)}</span>,
    },
    {
      title: t.col_status,
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => (
        <Tag color={s === 'paid' ? 'green' : 'gold'}>
          {s === 'paid' ? t.status_paid : t.status_upcoming}
        </Tag>
      ),
    },
    {
      title: t.col_actions,
      key: 'actions',
      width: 130,
      render: (_: unknown, record: ScheduleItem) => (
        <Space size={4}>
          <Button
            size="small"
            type={record.status === 'paid' ? 'default' : 'primary'}
            ghost={record.status !== 'paid'}
            icon={record.status === 'paid' ? <UndoOutlined /> : <CheckOutlined />}
            onClick={() => toggleStatus(record)}
          >
            {record.status === 'paid' ? t.btn_undo : t.btn_paid}
          </Button>
          <Popconfirm title="Delete schedule?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" type="text" danger icon={<DeleteOutlined />} />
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
            {formatT(t.schedule_title, { year: yearLabel })}
          </Title>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              form.setFieldsValue({ kind: 'expense', frequency: 'monthly', due_day: 5, category: 'Rent room' });
              setModalOpen(true);
            }}
          >
            {t.add_schedule}
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={15}>
          <Card className="chart-card" title={t.monthly_schedule_list} styles={{ body: { overflow: 'hidden' } }}>
            <Table
              rowKey="id"
              loading={loading}
              dataSource={items}
              columns={columns}
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} xl={9}>
          <Card
            className="chart-card"
            title={t.calendar_view}
            extra={
              <Space size={8} style={{ fontSize: 12 }}>
                <Badge status="warning" text={t.bill} />
                <Badge status="success" text={t.income} />
                <Badge status="processing" text={t.saving} />
              </Space>
            }
          >
            <Calendar
              fullscreen={false}
              value={dayjs(`${safeYear}-${String(month === 0 ? 1 : month).padStart(2, '0')}-01`)}
              cellRender={cellRender}
            />
          </Card>
        </Col>
      </Row>

      <Modal title={t.modal_add_schedule} open={modalOpen} onOk={handleCreate} onCancel={() => setModalOpen(false)} okText={t.btn_save} cancelText={t.btn_cancel}>
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Title" rules={[{ required: true }]}>
            <Input placeholder="e.g. Room Rent, EDC Electricity" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="kind" label="Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Expense / Bill', value: 'expense' },
                    { label: 'Income / Salary', value: 'income' },
                    { label: 'Saving Transfer', value: 'saving' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="due_day" label="Start Day (1-31)" rules={[{ required: true }]}>
                <InputNumber min={1} max={31} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="due_end_day" label="End Day (optional)">
                <InputNumber min={1} max={31} style={{ width: '100%' }} placeholder="e.g. 25" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select
              options={[
                ...EXPENSE_CATEGORIES.map((c) => ({ label: c, value: c })),
                { label: 'Salary', value: 'Salary' },
                { label: 'Salary Saving', value: 'Salary Saving' },
              ]}
            />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="amount_khr" label="Amount (KHR)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="amount_usd" label="Or Amount (USD)">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="note" label="Note">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};
