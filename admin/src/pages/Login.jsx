import { useState } from 'react';
import { Card, Form, Input, Button, Alert, Typography } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import api from '../api/axios';

// Sirf Admin role wale users login kar sakte hain
export default function Login({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFinish = async (values) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', values);
      const { user, token } = res.data;

      if (user.role !== 'admin') {
        setError('Access denied. Admin accounts only.');
        return;
      }

      localStorage.setItem('smilecare_admin_token', token);
      localStorage.setItem('smilecare_admin_user', JSON.stringify(user));
      onLoginSuccess(user);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f4f7f6',
        padding: 16,
      }}
    >
      <Card style={{ width: 400, borderRadius: 12 }}>
        <Typography.Title level={3} style={{ textAlign: 'center', marginBottom: 4, color: '#1eac6c' }}>
          SmileCare Admin
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ textAlign: 'center', marginBottom: 24 }}>
          Sign in to manage doctors
        </Typography.Paragraph>

        <Form layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="email"
            label="Admin Email"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
          >
            <Input size="large" prefix={<MailOutlined />} placeholder="admin@smilecare.com" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password size="large" prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Log In
          </Button>
        </Form>
      </Card>
    </div>
  );
}
