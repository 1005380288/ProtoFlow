import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Form, Input, Button, Typography, message } from 'antd';
import { MailOutlined, LockOutlined } from '@ant-design/icons';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useThemeStore((s) => s.currentTheme);
  const login = useAuthStore((s) => s.login);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const from = (location.state as { from?: string })?.from || '/';

  const handleSubmit = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('登录成功');
      navigate(from, { replace: true });
    } catch (err: any) {
      // 如果 interceptor 没处理，显示通用错误
      const msg = err?.response?.data?.message || err?.message || '登录失败';
      message.error(msg);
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
          width: 400,
          padding: 40,
          background: theme.bgCard,
          borderRadius: 16,
          border: `1px solid ${theme.borderColor}`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: theme.gradients[0],
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              fontWeight: 700,
              color: '#fff',
              marginBottom: 16,
            }}
          >
            P
          </div>
          <Title level={3} style={{ margin: 0, color: theme.textPrimary }}>
            登录 ProtoFlow
          </Title>
        </div>

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="邮箱" size="large" />
          </Form.Item>
          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center' }}>
          <Text style={{ color: theme.textSecondary }}>
            还没有账号？{' '}
            <Link to="/register" style={{ color: theme.colorPrimary }}>
              立即注册
            </Link>
          </Text>
          <br />
          <Link to="/forgot-password" style={{ color: theme.textSecondary, fontSize: 13 }}>
            忘记密码？
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
