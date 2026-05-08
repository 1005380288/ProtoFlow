import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Typography, Steps, message } from 'antd';
import { MailOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons';
import { authApi } from '@/api/authApi';
import { useThemeStore } from '@/stores/themeStore';

const { Title, Text } = Typography;

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailForm] = Form.useForm();
  const [resetForm] = Form.useForm();

  const handleSendCode = async (values: { email: string }) => {
    setLoading(true);
    try {
      await authApi.forgotPassword({ email: values.email });
      setEmail(values.email);
      message.success('验证码已发送到您的邮箱');
      setStep(1);
    } catch {
      // error handled by interceptor
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (values: { code: string; newPassword: string }) => {
    setLoading(true);
    try {
      await authApi.resetPassword({ email, code: values.code, newPassword: values.newPassword });
      message.success('密码重置成功，请登录');
      navigate('/login');
    } catch {
      // error handled by interceptor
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
        background: theme.bgPrimary,
        fontFamily: theme.fontFamily,
      }}
    >
      <div
        style={{
          width: 420,
          padding: 40,
          background: theme.bgCard,
          borderRadius: 16,
          border: `1px solid ${theme.borderColor}`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={3} style={{ margin: 0, color: theme.textPrimary }}>
            忘记密码
          </Title>
        </div>

        <Steps
          current={step}
          size="small"
          style={{ marginBottom: 32 }}
          items={[{ title: '输入邮箱' }, { title: '重置密码' }]}
        />

        {step === 0 && (
          <Form form={emailForm} layout="vertical" onFinish={handleSendCode}>
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="注册邮箱" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                发送验证码
              </Button>
            </Form.Item>
          </Form>
        )}

        {step === 1 && (
          <Form form={resetForm} layout="vertical" onFinish={handleResetPassword}>
            <Text style={{ color: theme.textSecondary, display: 'block', marginBottom: 16 }}>
              验证码已发送至 {email}
            </Text>
            <Form.Item
              name="code"
              rules={[{ required: true, message: '请输入验证码' }]}
            >
              <Input prefix={<SafetyOutlined />} placeholder="6位验证码" size="large" maxLength={6} />
            </Form.Item>
            <Form.Item
              name="newPassword"
              rules={[
                { required: true, message: '请输入新密码' },
                { min: 8, message: '密码长度至少 8 个字符' },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="新密码（至少8位）" size="large" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                重置密码
              </Button>
            </Form.Item>
          </Form>
        )}

        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <Link to="/login" style={{ color: theme.textSecondary }}>
            返回登录
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
