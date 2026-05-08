import React, { useEffect, useState, useCallback } from 'react';
import {
  Drawer,
  Table,
  Button,
  Select,
  Input,
  Space,
  Tag,
  Popconfirm,
  Form,
  message,
  Typography,
} from 'antd';
import { PlusOutlined, SearchOutlined, DeleteOutlined } from '@ant-design/icons';
import { permissionApi } from '@/api/permissionApi';
import { userApi } from '@/api/userApi';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';
import type { MemberVO, UserVO } from '@/types';

const { Text } = Typography;

interface MemberManagementPanelProps {
  mode: 'group' | 'project';
  targetId: number;
  visible: boolean;
  onClose: () => void;
}

const ROLE_OPTIONS_ADMIN = [
  { value: 'PROJECT_ADMIN', label: '项目管理员' },
  { value: 'EDITOR', label: '编辑者' },
  { value: 'VIEWER', label: '查看者' },
];

const ROLE_OPTIONS_PA = [
  { value: 'EDITOR', label: '编辑者' },
  { value: 'VIEWER', label: '查看者' },
];

const ROLE_LABELS: Record<string, string> = {
  PROJECT_ADMIN: '项目管理员',
  EDITOR: '编辑者',
  VIEWER: '查看者',
  SUPER_ADMIN: '超级管理员',
};

const MemberManagementPanel: React.FC<MemberManagementPanelProps> = ({
  mode,
  targetId,
  visible,
  onClose,
}) => {
  const theme = useThemeStore((s) => s.currentTheme);
  const { user } = useAuthStore();
  const isSuperAdmin = user?.globalRole === 'SUPER_ADMIN';
  const roleOptions = isSuperAdmin ? ROLE_OPTIONS_ADMIN : ROLE_OPTIONS_PA;

  const [members, setMembers] = useState<MemberVO[]>([]);
  const [loading, setLoading] = useState(false);
  const [addVisible, setAddVisible] = useState(false);
  const [searchResults, setSearchResults] = useState<UserVO[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState('EDITOR');

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const data =
        mode === 'group'
          ? await permissionApi.getGroupMembers(targetId)
          : await permissionApi.getProjectMembers(targetId);
      setMembers(data);
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false);
    }
  }, [mode, targetId]);

  useEffect(() => {
    if (visible) {
      fetchMembers();
    }
  }, [visible, fetchMembers]);

  const handleAddMember = async () => {
    if (!selectedUserId) {
      message.warning('请选择用户');
      return;
    }
    try {
      if (mode === 'group') {
        await permissionApi.addGroupMember(targetId, { userId: selectedUserId, role: selectedRole });
      } else {
        await permissionApi.addProjectMember(targetId, { userId: selectedUserId, role: selectedRole });
      }
      message.success('成员已添加');
      setAddVisible(false);
      setSearchResults([]);
      setSelectedUserId(null);
      fetchMembers();
    } catch {
      // handled by interceptor
    }
  };

  const handleUpdateRole = async (userId: number, role: string) => {
    try {
      if (mode === 'group') {
        await permissionApi.updateGroupMemberRole(targetId, userId, { role });
      } else {
        await permissionApi.updateProjectMemberRole(targetId, userId, { role });
      }
      message.success('角色已更新');
      fetchMembers();
    } catch {
      // handled by interceptor
    }
  };

  const handleRemoveMember = async (userId: number) => {
    try {
      if (mode === 'group') {
        await permissionApi.removeGroupMember(targetId, userId);
      } else {
        await permissionApi.removeProjectMember(targetId, userId);
      }
      message.success('成员已移除');
      fetchMembers();
    } catch {
      // handled by interceptor
    }
  };

  const columns = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string, record: MemberVO) => {
        if (record.source === 'inherited') {
          return (
            <Space>
              <Text>{ROLE_LABELS[role] || role}</Text>
              <Tag color="blue">继承</Tag>
            </Space>
          );
        }
        return (
          <Select
            value={role}
            size="small"
            style={{ width: 120 }}
            onChange={(val) => handleUpdateRole(record.userId, val)}
            options={roleOptions}
          />
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_: unknown, record: MemberVO) => {
        if (record.source === 'inherited') return null;
        return (
          <Popconfirm
            title="确定移除该成员？"
            onConfirm={() => handleRemoveMember(record.userId)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        );
      },
    },
  ];

  return (
    <Drawer
      title={mode === 'group' ? '项目组成员管理' : '项目成员管理'}
      open={visible}
      onClose={onClose}
      width={560}
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddVisible(true)}>
          添加成员
        </Button>
      }
    >
      <Table
        dataSource={members}
        columns={columns}
        rowKey="userId"
        loading={loading}
        pagination={false}
        size="small"
      />

      {/* 添加成员弹窗 */}
      <Drawer
        title="添加成员"
        open={addVisible}
        onClose={() => {
          setAddVisible(false);
          setSearchResults([]);
          setSelectedUserId(null);
        }}
        width={400}
      >
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>选择用户</Text>
            <Select
              showSearch
              placeholder="输入用户名或邮箱搜索"
              style={{ width: '100%' }}
              value={selectedUserId}
              onChange={(val) => setSelectedUserId(val)}
              onSearch={(val) => {
                if (val.trim().length >= 1) {
                  userApi.searchUsers(val.trim()).then(setSearchResults);
                } else {
                  userApi.searchUsers('').then(setSearchResults);
                }
              }}
              onDropdownVisibleChange={(open) => {
                if (open && searchResults.length === 0) {
                  userApi.searchUsers('').then(setSearchResults);
                }
              }}
              filterOption={false}
              notFoundContent="未找到用户"
              options={searchResults.map((u) => ({
                value: u.id,
                label: `${u.username} (${u.email})`,
              }))}
              allowClear
            />
          </div>

          <div>
            <Text style={{ display: 'block', marginBottom: 8 }}>分配角色</Text>
            <Select
              value={selectedRole}
              onChange={setSelectedRole}
              style={{ width: '100%' }}
              options={roleOptions}
            />
          </div>

          <Button type="primary" block onClick={handleAddMember} disabled={!selectedUserId}>
            确认添加
          </Button>
        </Space>
      </Drawer>
    </Drawer>
  );
};

export default MemberManagementPanel;
