import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Input,
  Button,
  Modal,
  Form,
  Typography,
  Space,
  Spin,
  Empty,
  Avatar,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  FolderOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useProjectStore } from '@/stores/projectStore';
import { useThemeStore } from '@/stores/themeStore';
import AppHeader from '@/components/AppHeader';
import type { ProjectGroupVO } from '@/types';

const { Title, Text } = Typography;

const ProjectGroupList: React.FC = () => {
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const {
    groups,
    loading,
    searchKeyword,
    fetchGroups,
    searchGroups,
    createGroup,
    updateGroup,
    deleteGroup,
  } = useProjectStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<ProjectGroupVO | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const handleSearch = (value: string) => {
    searchGroups(value);
  };

  const handleCreate = () => {
    setEditingGroup(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEdit = (group: ProjectGroupVO) => {
    setEditingGroup(group);
    form.setFieldsValue({ name: group.name, description: group.description });
    setModalOpen(true);
  };

  const handleDelete = (group: ProjectGroupVO) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除项目组「${group.name}」吗？该操作将同时删除组内所有项目、页面和事件绑定数据，且不可恢复。`,
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteGroup(group.id);
        message.success('项目组已删除');
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingGroup) {
        await updateGroup(editingGroup.id, values);
        message.success('项目组已更新');
      } else {
        await createGroup(values);
        message.success('项目组已创建');
      }
      setModalOpen(false);
      form.resetFields();
    } catch {
      // validation failed
    }
  };

  const formatTime = (dateStr: string) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div style={{ minHeight: '100vh', background: theme.bgPrimary, fontFamily: theme.fontFamily }}>
      {/* 顶部导航栏 */}
      <AppHeader
        rightContent={
          <>
            <Input
              placeholder="搜索项目组..."
              allowClear
              prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
              style={{ width: 260, background: theme.bgCard, borderColor: theme.borderColor }}
              defaultValue={searchKeyword}
              onChange={(e) => handleSearch(e.target.value)}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              新建项目组
            </Button>
          </>
        }
      />

      {/* 内容区域 */}
      <div style={{ padding: '32px 48px' }}>
        <Title level={3} style={{ margin: '0 0 24px 0', color: theme.textPrimary }}>
          我的项目组
        </Title>

        <Spin spinning={loading}>
          {groups.length === 0 && !loading ? (
            <Empty
              description={
                <Text style={{ color: theme.textSecondary }}>
                  {searchKeyword ? '没有找到匹配的项目组' : '还没有项目组，点击上方按钮创建'}
                </Text>
              }
              style={{ marginTop: 120 }}
            />
          ) : (
            <Row gutter={[24, 24]}>
              {groups.map((group, index) => (
                <Col xs={24} sm={12} md={8} lg={6} key={group.id}>
                  <div
                    style={{
                      background: theme.bgCard,
                      border: `1px solid ${theme.borderColor}`,
                      borderRadius: 14,
                      overflow: 'hidden',
                      transition: 'all 0.25s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = theme.colorPrimary;
                      e.currentTarget.style.boxShadow = theme.isDark
                        ? `0 0 20px ${theme.colorPrimary}33`
                        : `0 4px 16px ${theme.colorPrimary}25`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = theme.borderColor;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {/* 顶部彩色渐变条 */}
                    <div
                      style={{
                        height: 4,
                        background: theme.gradients[index % theme.gradients.length],
                      }}
                    />

                    {/* 卡片内容 */}
                    <div style={{ padding: '20px 24px' }}>
                      <Space align="center" size={8} style={{ marginBottom: 12 }}>
                        <FolderOutlined style={{ color: theme.colorPrimary, fontSize: 18 }} />
                        <Title level={5} style={{ margin: 0, color: theme.textPrimary }}>
                          {group.name}
                        </Title>
                      </Space>
                      <div style={{ marginBottom: 4 }}>
                        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
                          包含 {group.projectCount} 个项目
                        </Text>
                      </div>
                      <div>
                        <Text style={{ color: theme.textSecondary, fontSize: 12, opacity: 0.7 }}>
                          最后修改：{formatTime(group.updatedAt)}
                        </Text>
                      </div>
                    </div>

                    {/* 底部操作区 */}
                    <div
                      style={{
                        display: 'flex',
                        borderTop: `1px solid ${theme.borderColor}`,
                        background: theme.isDark ? `${theme.bgSecondary}99` : `${theme.bgPrimary}88`,
                      }}
                    >
                      <Button
                        type="link"
                        style={{ flex: 1, color: theme.colorSecondary }}
                        onClick={() => navigate(`/groups/${group.id}`)}
                      >
                        查看项目
                      </Button>
                      <Button
                        type="link"
                        icon={<EditOutlined />}
                        style={{ color: theme.textSecondary }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEdit(group);
                        }}
                      />
                      <Button
                        type="link"
                        icon={<DeleteOutlined />}
                        danger
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(group);
                        }}
                      />
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Spin>
      </div>

      {/* 新建 / 编辑 Modal */}
      <Modal
        title={editingGroup ? '编辑项目组' : '新建项目组'}
        open={modalOpen}
        onOk={handleModalOk}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        okText={editingGroup ? '保存' : '创建'}
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="项目组名称"
            rules={[{ required: true, message: '项目组名称不能为空' }]}
          >
            <Input placeholder="请输入项目组名称" maxLength={100} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea
              placeholder="请输入项目组描述（可选）"
              rows={3}
              maxLength={500}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProjectGroupList;
