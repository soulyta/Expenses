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
  Table,
  Tag,
  Typography,
} from 'antd';
import { CheckOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api, formatKhr, formatUsd } from '../api/client';
import { Lang, translations } from '../i18n/translations';
import { BorrowingItem } from '../types/finance';

const { Title } = Typography;

export const BorrowingPage: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = translations[lang];
  const [items, setItems] = useState<BorrowingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const fetchItems = () => {
    setLoading(true);
    api
      .get('/borrowings')
      .then((res) => setItems(res.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleCreate = async () => {
    const values = await form.validateFields();
    await api.post('/borrowings', {
      ...values,
      date: values.date.format('YYYY-MM-DD'),
    });
    message.success('Record added');
    setModalOpen(false);
    fetchItems();
  };

  const toggleSettled = async (item: BorrowingItem) => {
    await api.put(`/borrowings/${item.id}`, { is_settled: !item.is_settled });
    message.success('Updated status');
    fetchItems();
  };

  const handleDelete = async (id: number) => {
    await api.delete(`/borrowings/${id}`);
    message.success('Deleted');
    fetchItems();
  };

  const columns = [
    { title: 'Name', dataIndex: 'person_name', key: 'person_name', render: (n: string) => <strong>{n}</strong> },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    {
      title: 'Direction',
      dataIndex: 'direction',
      key: 'direction',
      render: (d: string) => (
        <Tag color={d === 'lent' ? 'cyan' : 'orange'}>
          {d === 'lent' ? 'Person owes me' : 'I owe them'}
        </Tag>
      ),
    },
    { title: 'Amount (KHR)', dataIndex: 'amount_khr', key: 'amount_khr', render: (v: number) => formatKhr(v) },
    { title: 'Amount (USD)', dataIndex: 'amount_usd', key: 'amount_usd', render: (v: number) => formatUsd(v) },
    {
      title: 'Status',
      dataIndex: 'is_settled',
      key: 'is_settled',
      render: (s: boolean) => <Tag color={s ? 'green' : 'red'}>{s ? 'SETTLED' : 'OPEN'}</Tag>,
    },
    { title: 'Note', dataIndex: 'note', key: 'note' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: BorrowingItem) => (
        <Space>
          <Button size="small" icon={<CheckOutlined />} onClick={() => toggleSettled(record)}>
            {record.is_settled ? 'Reopen' : 'Settle'}
          </Button>
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.id)}>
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
            {t.borrowing_title}
          </Title>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              form.setFieldsValue({ date: dayjs('2027-01-15'), direction: 'lent' });
              setModalOpen(true);
            }}
          >
            {t.add_record}
          </Button>
        </Col>
      </Row>

      <Card className="chart-card">
        <Table rowKey="id" loading={loading} dataSource={items} columns={columns} pagination={false} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal title="Add Borrow / Lend Record" open={modalOpen} onOk={handleCreate} onCancel={() => setModalOpen(false)}>
        <Form form={form} layout="vertical">
          <Form.Item name="person_name" label="Person Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="direction" label="Type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'Person owes me', value: 'lent' },
                    { label: 'I owe them', value: 'borrowed' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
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
