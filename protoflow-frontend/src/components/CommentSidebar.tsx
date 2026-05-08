import React from 'react';
import { useThemeStore } from '@/stores/themeStore';
import type { CommentVO } from '@/types';

interface CommentSidebarProps {
  comments: CommentVO[];
  filterStatus: 'all' | 'unresolved' | 'resolved';
  onFilterChange: (status: 'all' | 'unresolved' | 'resolved') => void;
  onSelectComment: (id: number) => void;
  totalCount: number;
  unresolvedCount: number;
}

const truncate = (text: string, max = 50) =>
  text.length > max ? text.slice(0, max) + '...' : text;

const formatTime = (t: string) => {
  try {
    return new Date(t).toLocaleString('zh-CN');
  } catch {
    return t;
  }
};

const filters: { key: 'all' | 'unresolved' | 'resolved'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'unresolved', label: '未解决' },
  { key: 'resolved', label: '已解决' },
];

const CommentSidebar: React.FC<CommentSidebarProps> = ({
  comments,
  filterStatus,
  onFilterChange,
  onSelectComment,
  totalCount,
  unresolvedCount,
}) => {
  const theme = useThemeStore((s) => s.currentTheme);

  const filtered = comments.filter((c) => {
    if (filterStatus === 'unresolved') return !c.resolved;
    if (filterStatus === 'resolved') return c.resolved;
    return true;
  });

  return (
    <div
      style={{
        width: 320,
        height: '100%',
        background: theme.bgSecondary,
        borderLeft: `1px solid ${theme.borderColor}`,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* 统计信息 */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: `1px solid ${theme.borderColor}`,
        }}
      >
        <div style={{ fontWeight: 600, color: theme.textPrimary, fontSize: 14, marginBottom: 6 }}>
          评论列表
        </div>
        <div style={{ color: theme.textSecondary, fontSize: 12 }}>
          共 {totalCount} 条评论，{unresolvedCount} 条未解决
        </div>
      </div>

      {/* 筛选标签 */}
      <div
        style={{
          display: 'flex',
          gap: 4,
          padding: '8px 16px',
          borderBottom: `1px solid ${theme.borderColor}`,
        }}
      >
        {filters.map((f) => (
          <div
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            style={{
              padding: '4px 12px',
              borderRadius: 12,
              fontSize: 12,
              cursor: 'pointer',
              background: filterStatus === f.key ? theme.colorPrimary : 'transparent',
              color: filterStatus === f.key ? '#fff' : theme.textSecondary,
              border: filterStatus === f.key ? 'none' : `1px solid ${theme.borderColor}`,
              transition: 'all 0.2s',
            }}
          >
            {f.label}
          </div>
        ))}
      </div>

      {/* 评论卡片列表 */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: theme.textSecondary, fontSize: 13, padding: 24 }}>
            暂无评论
          </div>
        ) : (
          filtered.map((c, i) => (
            <div
              key={c.id}
              onClick={() => onSelectComment(c.id)}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                borderBottom: `1px solid ${theme.borderColor}`,
                transition: 'background 0.15s',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = theme.bgCard;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.background = 'transparent';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                {/* 序号圆点 */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: c.resolved ? '#52c41a' : '#7c5cfc',
                    opacity: c.resolved ? 0.5 : 1,
                    color: '#fff',
                    fontSize: 11,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, color: theme.textPrimary, fontSize: 13 }}>
                      {c.authorName}
                    </span>
                    {c.resolved && (
                      <span
                        style={{
                          fontSize: 10,
                          color: '#52c41a',
                          background: 'rgba(82,196,26,0.1)',
                          padding: '1px 6px',
                          borderRadius: 4,
                        }}
                      >
                        已解决
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div
                style={{
                  color: theme.textSecondary,
                  fontSize: 12,
                  lineHeight: 1.4,
                  marginLeft: 30,
                }}
              >
                {truncate(c.content)}
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 4,
                  marginLeft: 30,
                  color: theme.textSecondary,
                  fontSize: 11,
                }}
              >
                <span>{c.replyCount > 0 ? `${c.replyCount} 条回复` : '暂无回复'}</span>
                <span>{formatTime(c.createdAt)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSidebar;
