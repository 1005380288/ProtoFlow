import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Input, Button } from 'antd';
import { SendOutlined } from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import { useCommentStore } from '@/stores/commentStore';
import CommentPin from './CommentPin';
import CommentPopover from './CommentPopover';
import type { CommentVO } from '@/types';

interface CommentOverlayProps {
  iframeRef: React.RefObject<HTMLIFrameElement | null>;
  pageId: number;
}

const CommentOverlay: React.FC<CommentOverlayProps> = ({ iframeRef, pageId }) => {
  const theme = useThemeStore((s) => s.currentTheme);
  const {
    comments,
    isCommentMode,
    selectedCommentId,
    selectComment,
    addComment,
    resolveComment,
    unresolveComment,
    deleteComment,
    updateCommentPosition,
  } = useCommentStore();

  const [containerRect, setContainerRect] = useState({ width: 0, height: 0 });
  const [scrollOffset, setScrollOffset] = useState({ x: 0, y: 0 });
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const [newCommentPos, setNewCommentPos] = useState<{ x: number; y: number; pctX: number; pctY: number } | null>(null);
  const [newAuthor, setNewAuthor] = useState('');
  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const newPopoverRef = useRef<HTMLDivElement>(null);

  // 更新容器尺寸
  const updateRect = useCallback(() => {
    if (iframeRef.current) {
      const rect = iframeRef.current.getBoundingClientRect();
      setContainerRect({ width: rect.width, height: rect.height });
    }
  }, [iframeRef]);

  // 获取 iframe 内部滚动和内容尺寸
  const updateScrollAndSize = useCallback(() => {
    try {
      const iframeDoc = iframeRef.current?.contentDocument || iframeRef.current?.contentWindow?.document;
      if (iframeDoc) {
        setScrollOffset({
          x: iframeDoc.documentElement.scrollLeft || iframeDoc.body.scrollLeft || 0,
          y: iframeDoc.documentElement.scrollTop || iframeDoc.body.scrollTop || 0,
        });
        setContentSize({
          width: Math.max(iframeDoc.documentElement.scrollWidth, iframeDoc.body.scrollWidth || 0),
          height: Math.max(iframeDoc.documentElement.scrollHeight, iframeDoc.body.scrollHeight || 0),
        });
      }
    } catch {
      // 跨域时无法访问
    }
  }, [iframeRef]);

  useEffect(() => {
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [updateRect]);

  // 监听 iframe 内部滚动
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const attachScrollListener = () => {
      try {
        const iframeWin = iframe.contentWindow;
        if (iframeWin) {
          updateScrollAndSize();
          iframeWin.addEventListener('scroll', updateScrollAndSize);
          // 页面加载完成后获取内容尺寸
          iframeWin.addEventListener('load', updateScrollAndSize);
        }
      } catch {
        // 跨域
      }
    };

    iframe.addEventListener('load', attachScrollListener);
    attachScrollListener();

    return () => {
      iframe.removeEventListener('load', attachScrollListener);
      try {
        iframe.contentWindow?.removeEventListener('scroll', updateScrollAndSize);
        iframe.contentWindow?.removeEventListener('load', updateScrollAndSize);
      } catch {}
    };
  }, [iframeRef, updateScrollAndSize]);

  // 取消评论模式时清除未提交的输入
  useEffect(() => {
    if (!isCommentMode) {
      setNewCommentPos(null);
      setNewAuthor('');
      setNewContent('');
    }
  }, [isCommentMode]);

  // 获取有效的内容尺寸（用于百分比计算）
  const effectiveWidth = contentSize.width > 0 ? contentSize.width : containerRect.width;
  const effectiveHeight = contentSize.height > 0 ? contentSize.height : containerRect.height;

  // 点击覆盖层创建新评论 — 坐标相对于 iframe 内容（含滚动偏移）
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (!isCommentMode) return;
      if (!iframeRef.current) return;

      const rect = iframeRef.current.getBoundingClientRect();
      // 视口内的点击位置 + 滚动偏移 = 内容中的绝对位置
      const contentX = (e.clientX - rect.left) + scrollOffset.x;
      const contentY = (e.clientY - rect.top) + scrollOffset.y;
      const pctX = effectiveWidth > 0 ? contentX / effectiveWidth : 0;
      const pctY = effectiveHeight > 0 ? contentY / effectiveHeight : 0;

      selectComment(null);
      setNewCommentPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        pctX: Math.max(0, Math.min(1, pctX)),
        pctY: Math.max(0, Math.min(1, pctY)),
      });
      setNewAuthor('');
      setNewContent('');
    },
    [isCommentMode, iframeRef, selectComment, scrollOffset, effectiveWidth, effectiveHeight],
  );

  const handleSubmitComment = async () => {
    if (!newCommentPos || !newAuthor.trim() || !newContent.trim()) return;
    setSubmitting(true);
    try {
      await addComment(pageId, {
        authorName: newAuthor.trim(),
        content: newContent.trim(),
        positionX: newCommentPos.pctX,
        positionY: newCommentPos.pctY,
      });
      setNewCommentPos(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePinClick = (id: number) => {
    setNewCommentPos(null);
    selectComment(selectedCommentId === id ? null : id);
  };

  // 将内容百分比坐标转换为覆盖层上的像素位置（减去滚动偏移）
  const contentToOverlay = (pctX: number, pctY: number) => ({
    x: pctX * effectiveWidth - scrollOffset.x,
    y: pctY * effectiveHeight - scrollOffset.y,
  });

  const selectedComment = comments.find((c) => c.id === selectedCommentId) || null;
  const getPopoverPos = (comment: CommentVO) => {
    const pos = contentToOverlay(comment.positionX, comment.positionY);
    return { x: pos.x + 20, y: pos.y };
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      onWheel={(e) => {
        // 让滚轮事件穿透到 iframe
        if (iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.scrollBy(e.deltaX, e.deltaY);
        }
      }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        pointerEvents: isCommentMode ? 'auto' : 'none',
        zIndex: 5,
        cursor: isCommentMode ? 'crosshair' : 'default',
        overflow: 'hidden',
      }}
    >
      {/* 渲染所有图钉 — 仅评论模式下显示 */}
      {isCommentMode && comments.map((c, i) => {
        const pos = contentToOverlay(c.positionX, c.positionY);
        if (pos.x < -30 || pos.x > containerRect.width + 30 || pos.y < -30 || pos.y > containerRect.height + 30) {
          return null;
        }
        return (
          <CommentPin
            key={c.id}
            comment={c}
            index={i + 1}
            isSelected={c.id === selectedCommentId}
            onClick={handlePinClick}
            pixelX={pos.x}
            pixelY={pos.y}
            draggable
            onDragEnd={(newPctX, newPctY) => {
              updateCommentPosition(c.id, newPctX, newPctY);
            }}
            containerWidth={containerRect.width}
            containerHeight={containerRect.height}
            scrollOffset={scrollOffset}
            effectiveWidth={effectiveWidth}
            effectiveHeight={effectiveHeight}
          />
        );
      })}

      {isCommentMode && selectedComment && (
        <CommentPopover
          comment={selectedComment}
          position={getPopoverPos(selectedComment)}
          onResolve={() => resolveComment(selectedComment.id)}
          onUnresolve={() => unresolveComment(selectedComment.id)}
          onDelete={async () => {
            await deleteComment(selectedComment.id);
            selectComment(null);
          }}
          onClose={() => selectComment(null)}
        />
      )}

      {newCommentPos && (
        <div
          ref={newPopoverRef}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            left: newCommentPos.x + 20,
            top: newCommentPos.y,
            width: 280,
            background: theme.bgCard,
            border: `1px solid ${theme.borderColor}`,
            borderRadius: 8,
            padding: 12,
            zIndex: 100,
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{ fontWeight: 600, color: theme.textPrimary, fontSize: 13, marginBottom: 8 }}>
            添加评论
          </div>
          <Input
            size="small"
            placeholder="你的名字"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            style={{ marginBottom: 6 }}
          />
          <Input.TextArea
            size="small"
            placeholder="输入评论内容..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            rows={3}
            style={{ marginBottom: 8 }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
            <Button size="small" onClick={() => setNewCommentPos(null)}>取消</Button>
            <Button
              size="small"
              type="primary"
              icon={<SendOutlined />}
              loading={submitting}
              onClick={handleSubmitComment}
              disabled={!newAuthor.trim() || !newContent.trim()}
            >
              提交
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentOverlay;
