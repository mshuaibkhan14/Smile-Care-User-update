import { useEffect, useState } from 'react';
import {
  Layout,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Upload,
  Tag,
  Space,
  Avatar,
  Popconfirm,
  Typography,
  message,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  LogoutOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import api from '../api/axios';

const { Header, Content } = Layout;

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;

export default function DoctorsDashboard({ adminUser, onLogout }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [form] = Form.useForm();

  // Saare doctors backend se fetch karo
  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/dentists');
      setDoctors(res.data);
    } catch {
      message.error('Failed to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const openAddModal = () => {
    setEditingDoctor(null);
    setSelectedFile(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (doctor) => {
    setEditingDoctor(doctor);
    setSelectedFile(null);
    form.setFieldsValue({
      name: doctor.name,
      specialization: doctor.specialization,
      experience: doctor.experience,
      schedule: doctor.schedule,
      startTime: doctor.startTime,
      endTime: doctor.endTime,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingDoctor(null);
    setSelectedFile(null);
    form.resetFields();
  };

  // Client-side file check (server par Multer dobara verify karta hai)
  const beforeUpload = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      message.error('Only JPG, PNG, and WEBP images are allowed.');
      return Upload.LIST_IGNORE;
    }
    if (file.size / 1024 / 1024 > MAX_SIZE_MB) {
      message.error(`Image must be smaller than ${MAX_SIZE_MB}MB.`);
      return Upload.LIST_IGNORE;
    }
    setSelectedFile(file);
    return false; // Auto upload band — Save button par form-data ke sath jayega
  };

  // Doctor add ya edit (+ optional photo upload on edit, required on add)
  const handleSave = async (values) => {
    if (!editingDoctor && !selectedFile) {
      message.error('Please select a doctor photo.');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('specialization', values.specialization);
      formData.append('experience', values.experience);
      formData.append('schedule', JSON.stringify(values.schedule));
      formData.append('startTime', values.startTime);
      formData.append('endTime', values.endTime);

      if (selectedFile) {
        formData.append('photo', selectedFile);
      }

      if (editingDoctor) {
        const res = await api.patch(`/dentists/${editingDoctor.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setDoctors((prev) => prev.map((d) => (d.id === editingDoctor.id ? res.data : d)));
        message.success('Doctor updated successfully!');
      } else {
        const res = await api.post('/dentists', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setDoctors((prev) => [...prev, res.data]);
        message.success('Doctor added successfully!');
      }
      closeModal();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save doctor.');
    } finally {
      setSaving(false);
    }
  };

  // Doctor delete (+ Cloudinary photo destroy backend par auto hota hai)
  const handleDelete = async (doctor) => {
    try {
      await api.delete(`/dentists/${doctor.id}`);
      setDoctors((prev) => prev.filter((d) => d.id !== doctor.id));
      message.success(`${doctor.name} deleted.`);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to delete doctor.');
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Logout cookie clear best-effort
    }
    localStorage.removeItem('smilecare_admin_token');
    localStorage.removeItem('smilecare_admin_user');
    onLogout();
  };

  const columns = [
    {
      title: 'Photo',
      dataIndex: 'photo',
      key: 'photo',
      render: (photo, record) => <Avatar src={photo} alt={record.name} size={52} shape="square" />,
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Specialization',
      dataIndex: 'specialization',
      key: 'specialization',
    },
    {
      title: 'Experience',
      dataIndex: 'experience',
      key: 'experience',
    },
    {
      title: 'Schedule',
      dataIndex: 'schedule',
      key: 'schedule',
      render: (days = []) => days.map((d) => <Tag key={d} color="green">{d}</Tag>),
    },
    {
      title: 'Timing',
      key: 'timing',
      render: (_, record) => `${record.startTime} - ${record.endTime}`,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="primary" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
            Edit
          </Button>
          <Popconfirm
            title="Delete this doctor?"
            description="This also deletes the doctor photo from Cloudinary."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => handleDelete(record)}
          >
            <Button danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f4f7f6' }}>
      <Header
        style={{
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          borderBottom: '1px solid #e8e8e8',
        }}
      >
        <Typography.Title level={4} style={{ margin: 0, color: '#1eac6c' }}>
          SmileCare Admin — Doctors
        </Typography.Title>
        <Space>
          <Typography.Text type="secondary">{adminUser?.email}</Typography.Text>
          <Button icon={<LogoutOutlined />} onClick={handleLogout}>
            Logout
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: 24, maxWidth: 1200, width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={openAddModal}>
            Add Doctor
          </Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={doctors}
          loading={loading}
          pagination={false}
          scroll={{ x: true }}
        />
      </Content>

      <Modal
        open={modalOpen}
        title={editingDoctor ? `Edit ${editingDoctor.name}` : 'Add New Doctor'}
        onCancel={closeModal}
        footer={null}
        destroyOnHidden
      >
        <Form layout="vertical" form={form} onFinish={handleSave}>
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, whitespace: true, message: 'Enter name' },
              { min: 2, max: 60, message: 'Name must be 2–60 characters' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="specialization"
            label="Specialization"
            rules={[
              { required: true, whitespace: true, message: 'Enter specialization' },
              { min: 2, max: 80, message: 'Specialization must be 2–80 characters' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="experience"
            label="Experience"
            rules={[
              { required: true, whitespace: true, message: 'Enter experience' },
              { min: 2, max: 60, message: 'Experience must be 2–60 characters' },
            ]}
          >
            <Input placeholder="e.g. 12 years experience" />
          </Form.Item>
          <Form.Item
            name="schedule"
            label="Schedule Days"
            rules={[{ required: true, message: 'Select at least one day' }]}
          >
            <Select mode="multiple" options={WEEK_DAYS.map((d) => ({ label: d, value: d }))} />
          </Form.Item>
          <Space style={{ display: 'flex' }} align="start">
            <Form.Item
              name="startTime"
              label="Start Time"
              rules={[
                { required: true, message: 'Enter start time' },
                { pattern: /^([01]\d|2[0-3]):[0-5]\d$/, message: 'Use HH:MM (e.g. 18:00)' },
              ]}
            >
              <Input placeholder="18:00" />
            </Form.Item>
            <Form.Item
              name="endTime"
              label="End Time"
              rules={[
                { required: true, message: 'Enter end time' },
                { pattern: /^([01]\d|2[0-3]):[0-5]\d$/, message: 'Use HH:MM (e.g. 21:00)' },
              ]}
            >
              <Input placeholder="21:00" />
            </Form.Item>
          </Space>

          <Form.Item label="Doctor Photo (JPG/PNG/WEBP, max 5MB)">
            <Upload
              beforeUpload={beforeUpload}
              maxCount={1}
              accept=".jpg,.jpeg,.png,.webp"
              onRemove={() => setSelectedFile(null)}
            >
              <Button icon={<UploadOutlined />}>Choose New Photo</Button>
            </Upload>
          </Form.Item>

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={closeModal}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save Changes
            </Button>
          </Space>
        </Form>
      </Modal>
    </Layout>
  );
}
