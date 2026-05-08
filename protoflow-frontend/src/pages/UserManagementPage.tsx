import React, { useEffect, useState, useCallback } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  Popconfirm,
  message,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  LockOutlined,
  StopOutlined,
  CheckOutlined,
  TeamOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { userApi } from '@/api/userApi';
import { permissionApi } from '@/api/permissionApi';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import AppHeader from '@/components/AppHeader';
import type { UserVO, UserRoleVO } from '@/types';

const { Text } = Typography;

const UserManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const { user: currentUser } = useAuthStore();

  const [users, setUsers] = useState<UserVO[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);

  // Create user modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createForm] = Form.useForm();
  const [createLoading, setCreateLoading] = useState(false);

  // Reset password modal
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetUserId, setResetUserId] = useState<number | null>(null);
  const [resetForm] = Form.useForm();

  // Role management modal
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [roleUserId, setRoleUserId] = useState<number | null>(null);
  const [userRoles, setUserRoles] = useState<UserRoleVO[]>([]);
  const [roleLoading, setRoleLoading] = useState(false);

  // Guard: only SUPER_ADMIN
  useEffect(() => {
    if (currentUser && currentUser.globalRole !== 'SUPER_ADMIN') {
      message.error('无权限访问');
      navigate('/');
    }
  }, [currentUser, navigate]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await userApi.listUsers({ keyword: keyword || undefined, page, size: pageSize });
      setUsers(res.content);
      setTotal(res.totalElements);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [keyword, page, pageSize]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateUser = async () => {
    try {
      const values = await createForm.validateFields();
      setCreateLoading(true);
      await userApi.createUser(values);
      message.success('用户已创建');
      setCreateModalOpen(false);
      createForm.resetFields();
      fetchUsers();
    } catch {
      // validation or API error
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleStatus = async (record: UserVO) => {
    if (record.id === currentUser?.id) {
      message.warning('不能禁用自己的账号');
      return;
    }
    try {
      await userApi.updateUserStatus(record.id, { enabled: !record.enabled });
      message.success(record.enabled ? '用户已禁用' : '用户已启用');
      fetchUsers();
    } catch {
      // handled by interceptor
    }
  };

  const handleResetPassword = async () => {
    if (!resetUserId) return;
    try {
      const values = await resetForm.validateFields();
      await userApi.resetUserPassword(resetUserId, { newPassword: values.newPassword });
      message.success('密码已重置');
      setResetModalOpen(false);
      resetForm.resetFields();
    } catch {
      // handled
    }
  };

  const handleViewRoles = async (userId: number) => {
    setRoleUserId(userId);
    setRoleModalOpen(true);
    setRoleLoading(true);
    try {
      const roles = await permissionApi.getUserRoles(userId);
      setUserRoles(roles);
    } catch {
      // handled
    } finally {
      setRoleLoading(false);
    }
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    });
  };

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色',
      dataIndex: 'globalRole',
      key: 'globalRole',
      render: (role: string) => (
        <Tag color={role === 'SUPER_ADMIN' ? 'red' : 'default'}>
          {role === 'SUPER_ADMIN' ? '超级管理员' : '普通用户'}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      key: 'enabled',
      render: (enabled: boolean) => (
        <Tag color={enabled ? 'green' : 'red'}>{enabled ? '正常' : '已禁用'}</Tag>
      ),
    },
    { title: '注册时间', dataIndex: 'createdAt', key: 'createdAt', render: formatTime },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: UserVO) => (
        <Space size={4}>
          <Button type="link" size="small" icon={<TeamOutlined />} onClick={() => handleViewRoles(record.id)}>
            角色
          </Button>
          <Button
            type="link"
            size="small"
            icon={record.enabled ? <StopOutlined /> : <CheckOutlined />}
            danger={record.enabled}
            disabled={record.id === currentUser?.id}
            onClick={() => handleToggleStatus(record)}
          >
            {record.enabled ? '禁用' : '启用'}
          </Button>
          <Button
            type="link"
            size="small"
            icon={<LockOutlined />}
            onClick={() => {
              setResetUserId(record.id);
              resetForm.resetFields();
              setResetModalOpen(true);
            }}
          >
            重置密码
          </Button>
          <Popconfirm
            title="确定要删除该用户吗？"
            description="删除后该用户的所有角色和数据将被清除，且不可恢复。"
            onConfirm={async () => {
              try {
                await userApi.deleteUser(record.id);
                message.success('用户已删除');
                fetchUsers();
              } catch {
                // handled by interceptor
              }
            }}
            okText="确认删除"
            cancelText="取消"
            okButtonProps={{ danger: true }}
            disabled={record.id === currentUser?.id}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.id === currentUser?.id}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ minHeight: '100vh', background: theme.bgPrimary, fontFamily: theme.fontFamily }}>
      <AppHeader
        breadcrumbs={[{ label: '用户管理' }]}
        rightContent={
          <Space>
            <Input
              placeholder="搜索用户名或邮箱..."
              allowClear
              prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
              style={{ width: 240 }}
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value); setPage(0); }}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
              新增用户
            </Button>
          </Space>
        }
      />

      <div style={{ padding: '32px 48px' }}>
        <Table
          dataSource={users}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page + 1,
            pageSize,
            total,
            onChange: (p, s) => { setPage(p - 1); setPageSize(s); },
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 个用户`,
          }}
        />
      </div>

      {/* 新增用户 */}
      <Modal
        title="新增用户"
        open={createModalOpen}
        onOk={handleCreateUser}
        onCancel={() => { setCreateModalOpen(false); createForm.resetFields(); }}
        confirmLoading={createLoading}
        okText="创建"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={createForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="用户名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '请输入有效邮箱' },
          ]}>
            <Input placeholder="邮箱" />
          </Form.Item>
          <Form.Item name="password" label="初始密码" rules={[
            { required: true, message: '请输入密码' },
            { min: 8, message: '密码至少8位' },
          ]}>
            <Input.Password placeholder="初始密码（至少8位）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 重置密码 */}
      <Modal
        title="重置密码"
        open={resetModalOpen}
        onOk={handleResetPassword}
        onCancel={() => { setResetModalOpen(false); resetForm.resetFields(); }}
        okText="确认"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={resetForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="newPassword" label="新密码" rules={[
            { required: true, message: '请输入新密码' },
            { min: 8, message: '密码至少8位' },
          ]}>
            <Input.Password placeholder="新密码（至少8位）" />
          </Form.Item>
        </Form>
      </Modal>

      {/* 角色管理 */}
      <Modal
        title="用户角色"
        open={roleModalOpen}
        onCancel={() => setRoleModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Table
          dataSource={userRoles}
          loading={roleLoading}
          rowKey={(r) => `${r.projectGroupId}-${r.projectId}`}
          pagination={false}
          size="small"
          columns={[
            {
              title: '项目组',
              dataIndex: 'projectGroupName',
              render: (v: string | null) => v || '-',
            },
            {
              title: '项目',
              dataIndex: 'projectName',
              render: (v: string | null) => v || '-',
            },
            {
              title: '角色',
              dataIndex: 'role',
              render: (role: string) => {
                const labels: Record<string, string> = {
                  PROJECT_ADMIN: '项目管理员',
                  EDITOR: '编辑者',
                  VIEWER: '查看者',
                };
                return labels[role] || role;
              },
            },
          ]}
        />
      </Modal>
    </div>
  );
};

export default UserManagementPage;
