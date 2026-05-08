import React, { useState } from 'react';
import { Select, Button, message, Empty } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { usePreviewStore } from '@/stores/previewStore';
import { useEditorStore } from '@/stores/editorStore';
import { useThemeStore } from '@/stores/themeStore';

const PropertyPanel: React.FC = () => {
  const { selectedElement, eventBindings, addEventBinding, deleteEventBinding, fetchEventBindings } = usePreviewStore();
  const { pages, currentPage } = useEditorStore();
  const theme = useThemeStore((s) => s.currentTheme);
  const [eventType, setEventType] = useState<'onClick' | 'onHover'>('onClick');
  const [targetPageId, setTargetPageId] = useState<number | null>(null);

  const handleAddEvent = async () => {
    if (!selectedElement || !currentPage) return;
    if (!targetPageId) {
      message.warning('请选择目标页面');
      return;
    }
    try {
      await addEventBinding(currentPage.id, {
        elementSelector: selectedElement.cssSelector,
        eventType,
        targetPageId,
      });
      message.success('事件已添加');
      setTargetPageId(null);
    } catch {
      message.error('添加事件失败');
    }
  };

  const handleDeleteEvent = async (bindingId: number) => {
    if (!currentPage) return;
    try {
      await deleteEventBinding(bindingId, currentPage.id);
      message.success('事件已删除');
    } catch {
      message.error('删除失败');
    }
  };

  // 当前元素的绑定事件
  const currentBindings = selectedElement
    ? eventBindings.filter((b) => b.elementSelector === selectedElement.cssSelector)
    : [];

  if (!selectedElement) {
    return (
      <div style={{ padding: 16, textAlign: 'center' }}>
        <Empty
          description={<span style={{ color: theme.textSecondary, fontSize: 13 }}>点击预览区域中的元素查看属性</span>}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      </div>
    );
  }

  const sectionStyle: React.CSSProperties = {
    marginBottom: 16,
    padding: 12,
    background: theme.bgPrimary,
    borderRadius: 8,
    border: `1px solid ${theme.borderColor}`,
  };

  const labelStyle: React.CSSProperties = {
    color: theme.textSecondary,
    fontSize: 11,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 4,
  };

  const valueStyle: React.CSSProperties = {
    color: theme.textPrimary,
    fontSize: 13,
    wordBreak: 'break-all' as const,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* 标题 */}
      <div style={{ marginBottom: 12, color: theme.textSecondary, fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        元素属性
      </div>

      {/* 元素信息 */}
      <div style={sectionStyle}>
        <div style={labelStyle}>标签名</div>
        <div style={valueStyle}>&lt;{selectedElement.tagName}&gt;</div>
      </div>
      <div style={sectionStyle}>
        <div style={labelStyle}>Class</div>
        <div style={valueStyle}>{selectedElement.className || '(无)'}</div>
      </div>
      <div style={sectionStyle}>
        <div style={labelStyle}>文本内容</div>
        <div style={{ ...valueStyle, maxHeight: 60, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {selectedElement.textContent || '(无)'}
        </div>
      </div>

      {/* 事件绑定配置 */}
      <div style={{ marginBottom: 12, marginTop: 8, color: theme.textSecondary, fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        事件绑定
      </div>

      <div style={sectionStyle}>
        <div style={labelStyle}>事件类型</div>
        <Select
          value={eventType}
          onChange={(v) => setEventType(v)}
          style={{ width: '100%', marginBottom: 8 }}
          size="small"
          options={[
            { value: 'onClick', label: 'onClick (点击)' },
            { value: 'onHover', label: 'onHover (悬停)' },
          ]}
        />
        <div style={labelStyle}>目标页面</div>
        <Select
          value={targetPageId}
          onChange={(v) => setTargetPageId(v)}
          style={{ width: '100%', marginBottom: 8 }}
          size="small"
          placeholder="选择目标页面"
          options={pages.map((p) => ({ value: p.id, label: p.name }))}
          allowClear
        />
        <Button
          type="primary"
          size="small"
          icon={<PlusOutlined />}
          onClick={handleAddEvent}
          block
        >
          添加事件
        </Button>
      </div>

      {/* 已绑定事件列表 */}
      {currentBindings.length > 0 && (
        <>
          <div style={{ marginBottom: 8, color: theme.textSecondary, fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            已绑定事件
          </div>
          {currentBindings.map((binding) => (
            <div
              key={binding.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                background: theme.bgPrimary,
                borderRadius: 8,
                border: `1px solid ${theme.borderColor}`,
                marginBottom: 6,
              }}
            >
              <div style={{ flex: 1 }}>
                <span style={{ color: theme.colorPrimary, fontSize: 12 }}>{binding.eventType}</span>
                <span style={{ color: theme.textSecondary, fontSize: 12 }}> → </span>
                <span style={{ color: theme.textPrimary, fontSize: 12 }}>{binding.targetPageName}</span>
              </div>
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteEvent(binding.id)}
              />
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default PropertyPanel;
