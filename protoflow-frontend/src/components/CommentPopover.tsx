import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, Space, Divider } from 'antd';
import { CheckOutlined, UndoOutlined, DeleteOutlined, SendOutlined } from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import { commentReplyApi } from '@/api/commentReplyApi';
import type { CommentVO, CommentReplyVO, CreateCommentReplyDTO } from '@/types';

interface CommentPopoverProps {
  comment: CommentVO;
  position: { x: number; y: number };
  onResolve: () => void;
  onUnresolve: () => void;
  onDelete: () => void;
  onClose: () => void;
}

const CommentPopover: React.FC<CommentPopoverProps> = ({
  comment,
  position,
  onResolve,
  onUnresolve,
  onDelete,
  onClose,
}) => {
  const theme = useThemeStore((s) => s.currentTheme);
  const [replies, setReplies] = useState<CommentReplyVO[]>([]);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // 拖拽
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ startX: 0, startY: 0, origX: 0, origY: 0, active: false });

  useEffect(() => {
    commentReplyApi.listByComment(comment.id).then(setReplies).catch(() => {});
  }, [comment.id]);

  // 重置 offset 当 comment 变化
  useEffect(() => {
    setOffset({ x: 0, y: 0 });
  }, [comment.id]);

  const handleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: offset.x, origY: offset.y, active: true };

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current.active) return;
      setOffset({
        x: dragRef.current.origX + (ev.clientX - dragRef.current.startX),
        y: dragRef.current.origY + (ev.clientY - dragRef.current.startY),
      });
    };
    const onUp = () => {
      dragRef.current.active = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleReply = async () => {
    if (!replyAuthor.trim() || !replyContent.trim()) return;
    setSubmitting(true);
    try {
      const data: CreateCommentReplyDTO = { authorName: replyAuthor.trim(), content: replyContent.trim() };
      const reply = await commentReplyApi.create(comment.id, data);
      setReplies((prev) => [...prev, reply]);
      setReplyContent('');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (t: string) => {
    try { return new Date(t).toLocaleString('zh-CN'); } catch { return t; }
  };

  return (
    <div
      ref={popoverRef}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        left: position.x + offset.x,
        top: position.y + offset.y,
        width: 320,
        maxHeight: 450,
        overflowY: 'auto',
        background: theme.bgCard,
        border: `1px solid ${theme.borderColor}`,
        borderRadius: 8,
        zIndex: 100,
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
      }}
    >
      {/* 标题栏：左侧拖拽，右侧关闭 */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '6px 12px', borderBottom: `1px solid ${theme.borderColor}`,
        background: theme.isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
        borderRadius: '8px 8px 0 0',
      }}>
        <div onMouseDown={handleDragStart} style={{ flex: 1, cursor: 'move', userSelect: 'none', color: theme.textSecondary, fontSize: 11 }}>
          ⠿ 拖拽移动
        </div>
        <div
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          style={{ width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: theme.textSecondary, borderRadius: 4, fontSize: 13 }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.color = theme.textPrimary; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.color = theme.textSecondary; }}
        >✕</div>
      </div>

      <div style={{ padding: 14 }}>
        {/* 评论详情 */}
        <div style={{ fontWeight: 600, color: theme.textPrimary, fontSize: 14 }}>{comment.authorName}</div>
        <div style={{ color: theme.textSecondary, fontSize: 11, marginTop: 2 }}>{formatTime(comment.createdAt)}</div>
        <div style={{ color: theme.textPrimary, fontSize: 13, marginTop: 8, lineHeight: 1.5 }}>{comment.content}</div>

        {/* 操作按钮 */}
        <Space size={8} style={{ marginTop: 10, marginBottom: 8 }}>
          {comment.resolved ? (
            <Button size="small" icon={<UndoOutlined />} onClick={onUnresolve}>重新打开</Button>
          ) : (
            <Button size="small" type="primary" icon={<CheckOutlined />} onClick={onResolve} style={{ background: '#52c41a', borderColor: '#52c41a' }}>标记为已解决</Button>
          )}
          <Button size="small" danger icon={<DeleteOutlined />} onClick={onDelete}>删除评论</Button>
        </Space>

        {/* 回复列表 */}
        {replies.length > 0 && (
          <>
            <Divider style={{ margin: '8px 0', borderColor: theme.borderColor }} />
            <div style={{ fontSize: 12, color: theme.textSecondary, marginBottom: 6 }}>回复 ({replies.length})</div>
            {replies.map((r) => (
              <div key={r.id} style={{ padding: '6px 0', borderBottom: `1px solid ${theme.borderColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600, color: theme.textPrimary, fontSize: 12 }}>{r.authorName}</span>
                  <span style={{ color: theme.textSecondary, fontSize: 10 }}>{formatTime(r.createdAt)}</span>
                </div>
                <div style={{ color: theme.textPrimary, fontSize: 12, marginTop: 4 }}>{r.content}</div>
              </div>
            ))}
          </>
        )}

        {/* 回复输入 */}
        <Divider style={{ margin: '8px 0', borderColor: theme.borderColor }} />
        <Input size="small" placeholder="你的名字" value={replyAuthor} onChange={(e) => setReplyAuthor(e.target.value)} style={{ marginBottom: 6 }} />
        <div style={{ display: 'flex', gap: 6 }}>
          <Input size="small" placeholder="输入回复..." value={replyContent} onChange={(e) => setReplyContent(e.target.value)} onPressEnter={handleReply} style={{ flex: 1 }} />
          <Button size="small" type="primary" icon={<SendOutlined />} loading={submitting} onClick={handleReply} disabled={!replyAuthor.trim() || !replyContent.trim()} />
        </div>
      </div>
    </div>
  );
};

export default CommentPopover;
