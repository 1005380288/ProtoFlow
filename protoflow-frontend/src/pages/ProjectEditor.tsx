import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Tooltip, Space, message } from 'antd';
import {
  EyeOutlined,
  DownloadOutlined,
  BarChartOutlined,
  SaveOutlined,
  SelectOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useEditorStore } from '@/stores/editorStore';
import { usePreviewStore } from '@/stores/previewStore';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { projectApi } from '@/api/projectApi';
import AppHeader from '@/components/AppHeader';
import FileTree from '@/components/FileTree';
import CodeEditor from '@/components/CodeEditor';
import PreviewPanel from '@/components/PreviewPanel';
import PropertyPanel from '@/components/PropertyPanel';
import PreviewMode from '@/components/PreviewMode';
import ChartTemplatePanel from '@/components/ChartTemplatePanel';
import MemberManagementPanel from '@/components/MemberManagementPanel';
import { exportProject } from '@/utils/fileUtils';
import type { ProjectVO, ElementInfo } from '@/types';

const SIDEBAR_WIDTH = 250;
const PROPERTY_PANEL_WIDTH = 280;
const DIVIDER_HEIGHT = 4;

const ProjectEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = Number(id);
  const theme = useThemeStore((s) => s.currentTheme);

  const {
    currentPage,
    htmlContent,
    pages,
    splitRatio,
    isPreviewMode,
    fetchFileTree,
    fetchPages,
    updateHtmlContent,
    setSplitRatio,
    setCurrentProjectId,
    saveContent,
    selectPage,
    togglePreviewMode,
  } = useEditorStore();

  const {
    isPropertyPanelOpen,
    isElementSelectMode,
    selectedElement,
    eventBindings,
    selectElement,
    deselectElement,
    toggleElementSelectMode,
    fetchEventBindings,
  } = usePreviewStore();

  const [project, setProject] = useState<ProjectVO | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [chartPanelVisible, setChartPanelVisible] = useState(false);
  const [memberPanelVisible, setMemberPanelVisible] = useState(false);
  const editorAreaRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<any>(null);

  // Auth & permission
  const { user, getEffectiveProjectRole } = useAuthStore();
  const effectiveRole = project ? getEffectiveProjectRole(projectId, project.groupId) : null;
  const isViewer = effectiveRole === 'VIEWER';
  const canManageMembers = user?.globalRole === 'SUPER_ADMIN' || effectiveRole === 'PROJECT_ADMIN';

  // Load project data
  useEffect(() => {
    if (!projectId) return;
    setCurrentProjectId(projectId);
    fetchFileTree(projectId);
    fetchPages(projectId);
    projectApi.getDetail(projectId).then(setProject).catch(() => {
      message.error('项目不存在');
      navigate(-1);
    });
  }, [projectId, setCurrentProjectId, fetchFileTree, fetchPages, navigate]);

  // Fetch event bindings when page changes
  useEffect(() => {
    if (currentPage?.id) {
      fetchEventBindings(currentPage.id);
    }
  }, [currentPage?.id, fetchEventBindings]);

  // Export project as ZIP
  const handleExportProject = () => {
    exportProject(projectId, project?.name);
  };

  // Save current page
  const handleSave = async () => {
    try {
      await saveContent();
      message.success('已保存');
    } catch {
      message.error('保存失败');
    }
  };

  // Insert chart snippet
  const handleInsertChart = (snippet: string) => {
    const editor = editorInstanceRef.current;
    if (editor) {
      const position = editor.getPosition();
      const range = position
        ? new (window as any).monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column)
        : new (window as any).monaco.Range(1, 1, 1, 1);
      editor.executeEdits('chart-insert', [{ range, text: snippet }]);
    } else {
      // Fallback: append to content
      updateHtmlContent(htmlContent + '\n' + snippet);
    }
  };

  // Handle editor ready
  const handleEditorReady = useCallback((editor: any) => {
    editorInstanceRef.current = editor;
  }, []);

  // Element selection handlers
  const handleElementSelect = useCallback((info: ElementInfo) => {
    selectElement(info);
  }, [selectElement]);

  const handleDeselectElement = useCallback(() => {
    deselectElement();
  }, [deselectElement]);

  // Preview mode navigation
  const handleNavigateToPage = useCallback(async (pageId: number) => {
    await selectPage(pageId);
  }, [selectPage]);

  const handleExitPreview = useCallback(() => {
    togglePreviewMode();
  }, [togglePreviewMode]);

  // ========== Split drag logic ==========
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const container = editorAreaRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const ratio = Math.min(Math.max((y / rect.height) * 100, 15), 85);
      setSplitRatio(ratio);
    };
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, setSplitRatio]);

  // Preview mode overlay
  if (isPreviewMode && currentPage) {
    return (
      <PreviewMode
        currentPage={currentPage}
        pages={pages}
        eventBindings={eventBindings}
        onNavigateToPage={handleNavigateToPage}
        onExitPreview={handleExitPreview}
      />
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: theme.bgPrimary,
        fontFamily: theme.fontFamily,
        overflow: 'hidden',
      }}
    >
      {/* Top Toolbar - unified AppHeader */}
      <AppHeader
        breadcrumbs={[
          ...(project ? [{ label: project.name, path: `/groups/${project.groupId}` }] : []),
          ...(currentPage ? [{ label: currentPage.name }] : []),
        ]}
        rightContent={
          <Space size={4}>
            {!isViewer && (
              <Tooltip title="保存 (Ctrl+S)">
                <Button type="text" icon={<SaveOutlined />} onClick={handleSave} style={{ color: theme.textSecondary }} />
              </Tooltip>
            )}
            <Tooltip title="元素选择">
              <Button
                type="text"
                icon={<SelectOutlined />}
                onClick={toggleElementSelectMode}
                style={{ color: isElementSelectMode ? theme.colorPrimary : theme.textSecondary }}
              />
            </Tooltip>
            {!isViewer && (
              <Tooltip title="插入图表">
                <Button
                  type="text"
                  icon={<BarChartOutlined />}
                  onClick={() => setChartPanelVisible(true)}
                  style={{ color: theme.textSecondary }}
                />
              </Tooltip>
            )}
            <Tooltip title="预览">
              <Button
                type="text"
                icon={<EyeOutlined />}
                onClick={togglePreviewMode}
                style={{ color: theme.textSecondary }}
              />
            </Tooltip>
            {!isViewer && (
              <Button size="small" icon={<DownloadOutlined />} onClick={handleExportProject}>
                导出项目
              </Button>
            )}
            {canManageMembers && (
              <Button size="small" icon={<TeamOutlined />} onClick={() => setMemberPanelVisible(true)}>
                成员管理
              </Button>
            )}
          </Space>
        }
      />

      {/* Main Content: 3-column layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar: FileTree */}
        <div
          style={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            background: theme.bgSecondary,
            borderRight: `1px solid ${theme.borderColor}`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '10px 12px',
              borderBottom: `1px solid ${theme.borderColor}`,
              color: theme.textSecondary,
              fontSize: 12,
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            文件
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <FileTree projectId={projectId} />
          </div>
        </div>

        {/* Center: Editor + Preview (vertical split) */}
        <div
          ref={editorAreaRef}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}
        >
          {currentPage ? (
            <>
              <div style={{ height: `${splitRatio}%`, overflow: 'hidden' }}>
                <CodeEditor value={htmlContent} onChange={updateHtmlContent} onEditorReady={handleEditorReady} readOnly={isViewer} />
              </div>
              <div
                onMouseDown={handleDragStart}
                style={{
                  height: DIVIDER_HEIGHT,
                  background: isDragging ? theme.colorPrimary : theme.borderColor,
                  cursor: 'row-resize',
                  flexShrink: 0,
                  transition: isDragging ? 'none' : 'background 0.15s',
                  position: 'relative',
                  zIndex: 10,
                }}
                onMouseEnter={(e) => { if (!isDragging) e.currentTarget.style.background = theme.colorPrimary; }}
                onMouseLeave={(e) => { if (!isDragging) e.currentTarget.style.background = theme.borderColor; }}
              />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <PreviewPanel
                  htmlContent={htmlContent}
                  isElementSelectMode={isElementSelectMode}
                  onElementSelect={handleElementSelect}
                  onDeselectElement={handleDeselectElement}
                />
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.textSecondary, fontSize: 14 }}>
              请从左侧文件树中选择一个页面开始编辑
            </div>
          )}
        </div>

        {/* Right: Property Panel */}
        {isPropertyPanelOpen && (
          <div
            style={{
              width: PROPERTY_PANEL_WIDTH,
              flexShrink: 0,
              background: theme.bgSecondary,
              borderLeft: `1px solid ${theme.borderColor}`,
              overflow: 'auto',
              padding: 16,
            }}
          >
            <PropertyPanel />
          </div>
        )}
      </div>

      {/* Chart Template Panel */}
      <ChartTemplatePanel
        visible={chartPanelVisible}
        onInsert={handleInsertChart}
        onClose={() => setChartPanelVisible(false)}
      />

      {/* Member Management Panel */}
      {project && (
        <MemberManagementPanel
          mode="project"
          targetId={projectId}
          visible={memberPanelVisible}
          onClose={() => setMemberPanelVisible(false)}
        />
      )}
    </div>
  );
};

export default ProjectEditor;
