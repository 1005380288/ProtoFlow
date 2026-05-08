import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Row,
  Col,
  Breadcrumb,
  Button,
  Modal,
  Form,
  Input,
  Typography,
  Space,
  Spin,
  Empty,
  Tag,
  message,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  HomeOutlined,
  FolderOutlined,
  SearchOutlined,
  ArrowRightOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useProjectStore } from '@/stores/projectStore';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import AppHeader from '@/components/AppHeader';
import MemberManagementPanel from '@/components/MemberManagementPanel';
import type { ProjectVO } from '@/types';

const { Title, Text } = Typography;

const ProjectGroupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const {
    currentGroup,
    projects,
    loading,
    fetchGroupDetail,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    updateGroup,
    deleteGroup,
  } = useProjectStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectVO | null>(null);
  const [editGroupModalOpen, setEditGroupModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [groupForm] = Form.useForm();
  const [projectSearch, setProjectSearch] = useState('');
  const [memberPanelVisible, setMemberPanelVisible] = useState(false);
  const [projectMemberPanelVisible, setProjectMemberPanelVisible] = useState(false);
  const [projectMemberTargetId, setProjectMemberTargetId] = useState<number>(0);

  const groupId = Number(id);
  const { user, getGroupRole } = useAuthStore();
  const groupRole = getGroupRole(groupId);
  const canManageMembers = user?.globalRole === 'SUPER_ADMIN' || groupRole === 'PROJECT_ADMIN';

  useEffect(() => {
    if (groupId) {
      fetchGroupDetail(groupId);
      fetchProjects(groupId);
    }
  }, [groupId, fetchGroupDetail, fetchProjects]);

  const handleCreateProject = () => {
    setEditingProject(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEditProject = (project: ProjectVO) => {
    setEditingProject(project);
    form.setFieldsValue({ name: project.name });
    setModalOpen(true);
  };

  const handleDeleteProject = (project: ProjectVO) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除项目「${project.name}」吗？该操作将同时删除项目内所有文件夹、页面和事件绑定数据，且不可恢复。`,
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteProject(project.id);
        await fetchGroupDetail(groupId);
        message.success('项目已删除');
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingProject) {
        await updateProject(editingProject.id, values);
        message.success('项目已更新');
      } else {
        await createProject(groupId, values);
        message.success('项目已创建');
      }
      await fetchGroupDetail(groupId);
      setModalOpen(false);
      form.resetFields();
    } catch {
      // validation failed
    }
  };

  const handleEditGroup = () => {
    if (currentGroup) {
      groupForm.setFieldsValue({ name: currentGroup.name, description: currentGroup.description });
      setEditGroupModalOpen(true);
    }
  };

  const handleEditGroupOk = async () => {
    try {
      const values = await groupForm.validateFields();
      await updateGroup(groupId, values);
      await fetchGroupDetail(groupId);
      setEditGroupModalOpen(false);
      message.success('项目组已更新');
    } catch {
      // validation failed
    }
  };

  const handleDeleteGroup = () => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除项目组「${currentGroup?.name}」吗？该操作将同时删除组内所有项目、页面和事件绑定数据，且不可恢复。`,
      okText: '确认删除',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteGroup(groupId);
        message.success('项目组已删除');
        navigate('/');
      },
    });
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

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(projectSearch.toLowerCase())
  );

  return (
    <div style={{ minHeight: '100vh', background: theme.bgPrimary, fontFamily: theme.fontFamily }}>
      {/* 顶部导航栏 */}
      <AppHeader
        breadcrumbs={[
          { label: currentGroup?.name || '加载中...' },
        ]}
        rightContent={
          <>
            <Input
              placeholder="搜索项目..."
              allowClear
              prefix={<SearchOutlined style={{ color: theme.textSecondary }} />}
              style={{ width: 200, background: theme.bgCard, borderColor: theme.borderColor }}
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
            />
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateProject}>
              新建项目
            </Button>
          </>
        }
      />

      <div style={{ padding: '32px 48px' }}>

      {/* 项目组信息横幅 */}
      {currentGroup && (
        <div
          style={{
            background: theme.bgCard,
            border: `1px solid ${theme.borderColor}`,
            borderRadius: 14,
            padding: '24px 32px',
            marginBottom: 32,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
              <Space align="center" size={10} style={{ marginBottom: 8 }}>
                <FolderOutlined style={{ color: theme.colorPrimary, fontSize: 22 }} />
                <Title level={3} style={{ margin: 0, color: theme.textPrimary }}>
                  {currentGroup.name}
                </Title>
              </Space>
              {currentGroup.description && (
                <div style={{ marginBottom: 12 }}>
                  <Text style={{ color: theme.textSecondary }}>{currentGroup.description}</Text>
                </div>
              )}
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
                包含 {currentGroup.projectCount} 个项目 · 共 {currentGroup.pageCount} 个页面 · 创建于 {formatTime(currentGroup.createdAt)}
              </Text>
            </div>
            <Space size={8}>
              {canManageMembers && (
                <Button icon={<TeamOutlined />} onClick={() => setMemberPanelVisible(true)}>
                  成员管理
                </Button>
              )}
              <Button icon={<EditOutlined />} onClick={handleEditGroup}>
                编辑项目组
              </Button>
              <Button icon={<DeleteOutlined />} danger onClick={handleDeleteGroup}>
                删除
              </Button>
            </Space>
          </div>
        </div>
      )}

      {/* 项目列表 - 三列卡片网格 */}
      <Spin spinning={loading}>
        {filteredProjects.length === 0 && !loading ? (
          <Empty
            description={
              <Text style={{ color: theme.textSecondary }}>
                {projectSearch ? '没有找到匹配的项目' : '还没有项目，点击上方按钮创建'}
              </Text>
            }
            style={{ marginTop: 80 }}
          />
        ) : (
          <Row gutter={[24, 24]}>
            {filteredProjects.map((project) => (
              <Col xs={24} sm={12} md={8} key={project.id}>
                <div
                  style={{
                    background: theme.bgCard,
                    border: `1px solid ${theme.borderColor}`,
                    borderRadius: 14,
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = theme.colorPrimary;
                    e.currentTarget.style.boxShadow = `0 0 20px ${theme.colorPrimary}33`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = theme.borderColor;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* 卡片内容 */}
                  <div style={{ padding: '16px 20px' }}>
                    <Title level={5} style={{ margin: '0 0 8px 0', color: theme.textPrimary }}>
                      {project.name}
                    </Title>
                    <div style={{ marginBottom: 6 }}>
                      <Tag color="blue">{project.pageCount} 个页面</Tag>
                    </div>
                    <Text style={{ color: theme.textSecondary, fontSize: 12, opacity: 0.7 }}>
                      最后修改：{formatTime(project.updatedAt)}
                    </Text>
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
                      icon={<ArrowRightOutlined />}
                      style={{ flex: 1, color: theme.colorSecondary }}
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      打开项目
                    </Button>
                    {canManageMembers && (
                      <Button
                        type="link"
                        icon={<TeamOutlined />}
                        style={{ color: theme.textSecondary }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setProjectMemberTargetId(project.id);
                          setProjectMemberPanelVisible(true);
                        }}
                      />
                    )}
                    <Button
                      type="link"
                      icon={<EditOutlined />}
                      style={{ color: theme.textSecondary }}
                      onClick={() => handleEditProject(project)}
                    />
                    <Button
                      type="link"
                      icon={<DeleteOutlined />}
                      danger
                      onClick={() => handleDeleteProject(project)}
                    />
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Spin>
      </div>

      {/* 新建 / 编辑项目 Modal */}
      <Modal
        title={editingProject ? '编辑项目' : '新建项目'}
        open={modalOpen}
        onOk={handleModalOk}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        okText={editingProject ? '保存' : '创建'}
        cancelText="取消"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="项目名称"
            rules={[{ required: true, message: '项目名称不能为空' }]}
          >
            <Input placeholder="请输入项目名称" maxLength={100} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 编辑项目组 Modal */}
      <Modal
        title="编辑项目组"
        open={editGroupModalOpen}
        onOk={handleEditGroupOk}
        onCancel={() => {
          setEditGroupModalOpen(false);
          groupForm.resetFields();
        }}
        okText="保存"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={groupForm} layout="vertical" style={{ marginTop: 16 }}>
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

      {/* 项目组成员管理面板 */}
      <MemberManagementPanel
        mode="group"
        targetId={groupId}
        visible={memberPanelVisible}
        onClose={() => setMemberPanelVisible(false)}
      />

      {/* 项目成员管理面板 */}
      <MemberManagementPanel
        mode="project"
        targetId={projectMemberTargetId}
        visible={projectMemberPanelVisible}
        onClose={() => setProjectMemberPanelVisible(false)}
      />
    </div>
  );
};

export default ProjectGroupDetail;
