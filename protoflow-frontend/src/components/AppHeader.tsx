import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Space, Avatar, Typography, Dropdown, Modal, Form, Input, message } from 'antd';
import {
  UserOutlined,
  RightOutlined,
  LogoutOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { userApi } from '@/api/userApi';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import type { MenuProps } from 'antd';

const { Title } = Typography;

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface AppHeaderProps {
  breadcrumbs?: BreadcrumbItem[];
  rightContent?: React.ReactNode;
}

const AppHeader: React.FC<AppHeaderProps> = ({ breadcrumbs, rightContent }) => {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const { user, logout, fetchCurrentUser } = useAuthStore();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileForm] = Form.useForm();

  const isSuperAdmin = user?.globalRole === 'SUPER_ADMIN';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleEditProfile = () => {
    profileForm.setFieldsValue({
      username: user?.username,
      avatarUrl: user?.avatarUrl || '',
    });
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async () => {
    try {
      const values = await profileForm.validateFields();
      if (user) {
        await userApi.updateUser(user.id, {
          username: values.username,
          avatarUrl: values.avatarUrl || undefined,
        });
        message.success('个人信息已更新');
        setProfileModalOpen(false);
        fetchCurrentUser();
      }
    } catch {
      // validation or API error
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <SettingOutlined />,
      label: '个人信息',
      onClick: handleEditProfile,
    },
    ...(isSuperAdmin
      ? [
          {
            key: 'users',
            icon: <TeamOutlined />,
            label: '用户管理',
            onClick: () => navigate('/admin/users'),
          },
        ]
      : []),
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 32px',
          borderBottom: `1px solid ${theme.borderColor}`,
          background: theme.bgSecondary,
          flexShrink: 0,
        }}
      >
        {/* 左侧 Logo + 名称 + 面包屑 */}
        <Space align="center" size={12}>
          <Space
            align="center"
            size={10}
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: theme.gradients[0],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 700,
                color: '#fff',
              }}
            >
              P
            </div>
            <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>
              ProtoFlow
            </Title>
          </Space>

          {breadcrumbs && breadcrumbs.length > 0 && (
            <Space size={6} style={{ marginLeft: 8 }}>
              {breadcrumbs.map((item, i) => (
                <React.Fragment key={i}>
                  <RightOutlined style={{ color: theme.textSecondary, fontSize: 10 }} />
                  {item.path ? (
                    <span
                      style={{
                        color: theme.colorSecondary,
                        fontSize: 13,
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate(item.path!)}
                    >
                      {item.label}
                    </span>
                  ) : (
                    <span style={{ color: theme.textPrimary, fontSize: 13 }}>
                      {item.label}
                    </span>
                  )}
                </React.Fragment>
              ))}
            </Space>
          )}
        </Space>

        {/* 右侧内容 */}
        <Space size={12}>
          {rightContent}
          <ThemeSwitcher />
          <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar
                icon={<UserOutlined />}
                src={user?.avatarUrl || undefined}
                style={{ background: theme.colorPrimary }}
              />
              {user && (
                <span style={{ color: theme.textPrimary, fontSize: 13 }}>
                  {user.username}
                </span>
              )}
            </Space>
          </Dropdown>
        </Space>
      </div>

      {/* 个人信息编辑 Modal */}
      <Modal
        title="个人信息"
        open={profileModalOpen}
        onOk={handleSaveProfile}
        onCancel={() => setProfileModalOpen(false)}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={profileForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '用户名不能为空' }]}>
            <Input placeholder="用户名" />
          </Form.Item>
          <Form.Item name="avatarUrl" label="头像 URL">
            <Input placeholder="头像图片链接（可选）" />
          </Form.Item>
          <Form.Item label="邮箱">
            <Input value={user?.email} disabled />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default AppHeader;
