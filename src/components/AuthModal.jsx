import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Modal, Tabs, Form, Input, Button, Alert, Typography } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons';
import { closeAuthModal, openAuthModal, setCredentials } from '../store/authSlice';
import {
  useLoginUserMutation,
  useSignupUserMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
} from '../store/apiSlice';

export default function AuthModal() {
  const dispatch = useDispatch();
  const isModalOpen = useSelector((s) => s.auth.isModalOpen);
  const modalTab = useSelector((s) => s.auth.modalTab);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [otpEmail, setOtpEmail] = useState(''); // Jab set ho to OTP verification screen dikhti hai
  const [cooldown, setCooldown] = useState(0); // Resend OTP 60s countdown

  const [loginForm] = Form.useForm();
  const [signupForm] = Form.useForm();
  const [otpForm] = Form.useForm();

  const [loginUser, { isLoading: loginLoading }] = useLoginUserMutation();
  const [signupUser, { isLoading: signupLoading }] = useSignupUserMutation();
  const [verifyOtp, { isLoading: verifyLoading }] = useVerifyOtpMutation();
  const [resendOtp, { isLoading: resendLoading }] = useResendOtpMutation();

  // Resend OTP cooldown countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const closeAndReset = () => {
    dispatch(closeAuthModal());
    setError('');
    setInfo('');
    setOtpEmail('');
    setCooldown(0);
    loginForm.resetFields();
    signupForm.resetFields();
    otpForm.resetFields();
  };

  const handleLogin = async (values) => {
    setError('');
    setInfo('');
    try {
      const res = await loginUser(values).unwrap();
      dispatch(setCredentials({ user: res.user, token: res.token }));
      closeAndReset();
    } catch (err) {
      // Agar email verified nahi hai (403) to user ko direct OTP screen par le jao
      if (err?.status === 403) {
        setOtpEmail(values.email);
        setInfo('Please verify your email with the OTP sent to your inbox.');
        return;
      }
      setError(err?.data?.message || 'Invalid email or password.');
    }
  };

  const handleSignup = async (values) => {
    setError('');
    setInfo('');
    try {
      const res = await signupUser(values).unwrap();
      setOtpEmail(res.email || values.email);
      setInfo(res.message || 'OTP sent to your email. Please enter it below.');
      setCooldown(60);
    } catch (err) {
      setError(err?.data?.message || 'Something went wrong — try again.');
    }
  };

  const handleVerifyOtp = async (values) => {
    setError('');
    setInfo('');
    try {
      const res = await verifyOtp({ email: otpEmail, otp: values.otp }).unwrap();
      dispatch(setCredentials({ user: res.user, token: res.token }));
      closeAndReset();
    } catch (err) {
      setError(err?.data?.message || 'Invalid or expired OTP.');
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setInfo('');
    try {
      const res = await resendOtp({ email: otpEmail }).unwrap();
      setInfo(res.message || 'A new OTP has been sent to your email.');
      setCooldown(60);
    } catch (err) {
      setError(err?.data?.message || 'Could not resend OTP. Try again shortly.');
    }
  };

  return (
    <Modal open={isModalOpen} onCancel={closeAndReset} footer={null} title="Welcome to SmileCare" destroyOnHidden>
      {otpEmail ? (
        <Form layout="vertical" form={otpForm} onFinish={handleVerifyOtp}>
          <Typography.Paragraph>
            Enter the 6-digit OTP sent to <strong>{otpEmail}</strong>.
          </Typography.Paragraph>
          <Form.Item
            name="otp"
            label="OTP Code"
            rules={[
              { required: true, message: 'Enter the 6-digit OTP' },
              { pattern: /^\d{6}$/, message: 'OTP must be 6 digits' },
            ]}
          >
            <Input size="large" prefix={<SafetyOutlined />} placeholder="123456" maxLength={6} />
          </Form.Item>
          {info && <Alert type="success" showIcon message={info} style={{ marginBottom: 16 }} />}
          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
          <Button type="primary" htmlType="submit" block size="large" loading={verifyLoading}>
            Verify OTP
          </Button>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
            <Button type="link" style={{ padding: 0 }} onClick={() => { setOtpEmail(''); setError(''); setInfo(''); }}>
              Back
            </Button>
            <Button
              type="link"
              style={{ padding: 0 }}
              disabled={cooldown > 0}
              loading={resendLoading}
              onClick={handleResendOtp}
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
            </Button>
          </div>
        </Form>
      ) : (
        <Tabs
          activeKey={modalTab}
          onChange={(key) => {
            setError('');
            setInfo('');
            dispatch(openAuthModal(key));
          }}
          items={[
            {
              key: 'login',
              label: 'Log In',
              children: (
                <Form layout="vertical" form={loginForm} onFinish={handleLogin}>
                  <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}>
                    <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" />
                  </Form.Item>
                  <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Enter your password' }]}>
                    <Input.Password size="large" prefix={<LockOutlined />} placeholder="Password" />
                  </Form.Item>
                  {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
                  <Button type="primary" htmlType="submit" block size="large" loading={loginLoading}>
                    Log In
                  </Button>
                </Form>
              ),
            },
            {
              key: 'signup',
              label: 'Sign Up',
              children: (
                <Form layout="vertical" form={signupForm} onFinish={handleSignup}>
                  <Form.Item
                    name="name"
                    label="Full Name"
                    rules={[
                      { required: true, whitespace: true, message: 'Enter your name' },
                      { min: 2, max: 50, message: 'Name must be 2–50 characters' },
                    ]}
                  >
                    <Input size="large" prefix={<UserOutlined />} placeholder="Your name" />
                  </Form.Item>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
                  >
                    <Input size="large" prefix={<MailOutlined />} placeholder="you@example.com" />
                  </Form.Item>
                  <Form.Item
                    name="phone"
                    label="Phone"
                    rules={[
                      { required: true, message: 'Enter your phone number' },
                      { pattern: /^03\d{2}-?\d{7}$/, message: 'Use format 03xx-xxxxxxx' },
                    ]}
                  >
                    <Input size="large" prefix={<PhoneOutlined />} placeholder="03xx-xxxxxxx" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Password"
                    rules={[
                      { required: true, message: 'Choose a password' },
                      { min: 6, max: 64, message: 'Password must be 6–64 characters' },
                    ]}
                  >
                    <Input.Password size="large" prefix={<LockOutlined />} placeholder="Choose a password" />
                  </Form.Item>
                  {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
                  <Button type="primary" htmlType="submit" block size="large" loading={signupLoading}>
                    Create Account
                  </Button>
                </Form>
              ),
            },
          ]}
        />
      )}
    </Modal>
  );
}
