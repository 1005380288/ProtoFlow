import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Button, Space } from 'antd';
import {
  ArrowLeftOutlined,
  MessageOutlined,
  UnorderedListOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  FileOutlined,
} from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import { useCommentStore } from '@/stores/commentStore';
import CommentOverlay from './CommentOverlay';
import CommentSidebar from './CommentSidebar';
import type { PageDetailVO, PageVO, EventBindingVO } from '@/types';

interface PreviewModeProps {
  currentPage: PageDetailVO;
  pages: PageVO[];
  eventBindings: EventBindingVO[];
  onNavigateToPage: (pageId: number) => void;
  onExitPreview: () => void;
}

const ECHARTS_CDN = '<script src="https://cdn.jsdelivr.net/npm/echarts@5/dist/echarts.min.js"><\/script>';

function buildEventScript(bindings: EventBindingVO[], pages: PageVO[]): string {
  const pageMap: Record<number, string> = {};
  pages.forEach((p) => { pageMap[p.id] = p.name; });
  const bindingsJson = JSON.stringify(
    bindings.map((b) => ({
      selector: b.elementSelector,
      eventType: b.eventType,
      targetPageId: b.targetPageId,
      targetPageName: pageMap[b.targetPageId] || '',
    }))
  );
  return `
<script>
(function() {
  var bindings = ${bindingsJson};
  var tooltip = null;
  function createTooltip() {
    tooltip = document.createElement('div');
    tooltip.style.cssText = 'position:fixed;bottom:20px;right:20px;background:rgba(42,42,61,0.95);color:#fff;padding:8px 16px;border-radius:8px;font-size:13px;z-index:100000;pointer-events:none;display:none;box-shadow:0 4px 12px rgba(0,0,0,0.3);border:1px solid rgba(124,92,252,0.3);';
    document.body.appendChild(tooltip);
  }
  function showTooltip(text) { if (!tooltip) createTooltip(); tooltip.textContent = '跳转到: ' + text; tooltip.style.display = 'block'; }
  function hideTooltip() { if (tooltip) tooltip.style.display = 'none'; }
  var style = document.createElement('style');
  style.textContent = '.protoflow-bound-element:hover { box-shadow: 0 0 10px rgba(124, 92, 252, 0.6) !important; cursor: pointer !important; transition: box-shadow 0.2s; }';
  document.head.appendChild(style);
  bindings.forEach(function(b) {
    try {
      var els = document.querySelectorAll(b.selector);
      els.forEach(function(el) {
        el.classList.add('protoflow-bound-element');
        if (b.eventType === 'onClick') { el.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); window.parent.postMessage({ type: 'EVENT_TRIGGERED', payload: { targetPageId: b.targetPageId } }, '*'); }); }
        if (b.eventType === 'onHover') { el.addEventListener('mouseenter', function() { showTooltip(b.targetPageName); window.parent.postMessage({ type: 'EVENT_TRIGGERED', payload: { targetPageId: b.targetPageId } }, '*'); }); }
        el.addEventListener('mouseenter', function() { showTooltip(b.targetPageName); });
        el.addEventListener('mouseleave', function() { hideTooltip(); });
      });
    } catch(e) {}
  });
})();
<\/script>
`;
}

const PAGE_LIST_WIDTH = 220;

const PreviewMode: React.FC<PreviewModeProps> = ({
  currentPage,
  pages,
  eventBindings,
  onNavigateToPage,
  onExitPreview,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const theme = useThemeStore((s) => s.currentTheme);
  const [isPageListOpen, setIsPageListOpen] = useState(false);

  const {
    comments,
    isCommentMode,
    isSidebarOpen,
    filterStatus,
    fetchComments,
    toggleCommentMode,
    toggleSidebar,
    setFilterStatus,
    selectComment,
  } = useCommentStore();

  // 页面切换时加载评论
  useEffect(() => {
    fetchComments(currentPage.id);
  }, [currentPage.id, fetchComments]);

  // 取消评论模式时清除未提交的输入（通过 commentStore 的 cancelPendingComment）
  const handleToggleCommentMode = useCallback(() => {
    toggleCommentMode();
  }, [toggleCommentMode]);

  const buildSrcdoc = useCallback((html: string) => {
    let result = html || '';
    if (result.includes('</head>')) {
      result = result.replace('</head>', ECHARTS_CDN + '\n</head>');
    } else if (result.includes('<body')) {
      result = result.replace('<body', ECHARTS_CDN + '\n<body');
    } else {
      result = ECHARTS_CDN + '\n' + result;
    }
    const eventScript = buildEventScript(eventBindings, pages);
    if (result.includes('</body>')) {
      result = result.replace('</body>', eventScript + '\n</body>');
    } else {
      result = result + eventScript;
    }
    return result;
  }, [eventBindings, pages]);

  // 监听 iframe 消息 — 页面跳转时替换而不是追加
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || e.data.type !== 'EVENT_TRIGGERED') return;
      const { targetPageId } = e.data.payload || {};
      if (targetPageId) {
        onNavigateToPage(targetPageId);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onNavigateToPage]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        background: theme.bgPrimary,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 顶部工具栏 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          height: 48,
          background: theme.bgSecondary,
          borderBottom: `1px solid ${theme.borderColor}`,
          flexShrink: 0,
        }}
      >
        <Space size={12}>
          {/* 页面列表展开按钮 */}
          <Button
            type="text"
            icon={isPageListOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
            onClick={() => setIsPageListOpen(!isPageListOpen)}
            style={{ color: theme.textSecondary }}
          />
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={onExitPreview}
            style={{ color: theme.textSecondary }}
          >
            返回编辑
          </Button>
          {/* 当前页面名称 */}
          <span style={{ color: theme.textPrimary, fontSize: 14, fontWeight: 500 }}>
            {currentPage.name}
          </span>
        </Space>

        <Space size={8}>
          <Button
            type={isCommentMode ? 'primary' : 'text'}
            icon={<MessageOutlined />}
            onClick={handleToggleCommentMode}
            style={isCommentMode ? {} : { color: theme.textSecondary }}
            size="small"
          >
            评论模式
          </Button>
          <Button
            type={isSidebarOpen ? 'primary' : 'text'}
            icon={<UnorderedListOutlined />}
            onClick={toggleSidebar}
            style={isSidebarOpen ? {} : { color: theme.textSecondary }}
            size="small"
          >
            评论列表
          </Button>
        </Space>
      </div>

      {/* 主内容区 */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        {/* 左侧页面列表栏 */}
        {isPageListOpen && (
          <div
            style={{
              width: PAGE_LIST_WIDTH,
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
              }}
            >
              页面列表
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
              {pages.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onNavigateToPage(p.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    cursor: 'pointer',
                    borderRadius: 6,
                    margin: '0 4px',
                    background: p.id === currentPage.id ? `${theme.colorPrimary}22` : 'transparent',
                    color: p.id === currentPage.id ? theme.colorPrimary : theme.textPrimary,
                    fontSize: 13,
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    if (p.id !== currentPage.id) e.currentTarget.style.background = `${theme.colorPrimary}11`;
                  }}
                  onMouseLeave={(e) => {
                    if (p.id !== currentPage.id) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <FileOutlined style={{ fontSize: 13 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* iframe 预览区 */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <iframe
            ref={iframeRef}
            srcDoc={buildSrcdoc(currentPage.htmlContent || '')}
            style={{ width: '100%', height: '100%', border: 'none', background: '#ffffff' }}
            sandbox="allow-scripts allow-same-origin"
            title="Preview Mode"
          />
          <CommentOverlay iframeRef={iframeRef} pageId={currentPage.id} />
        </div>

        {/* 评论侧边栏 */}
        {isSidebarOpen && (
          <CommentSidebar
            comments={comments}
            filterStatus={filterStatus}
            onFilterChange={setFilterStatus}
            onSelectComment={(id) => selectComment(id)}
            totalCount={comments.length}
            unresolvedCount={comments.filter((c) => !c.resolved).length}
          />
        )}
      </div>
    </div>
  );
};

export default PreviewMode;
