import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Typography, Spin, Empty, Button, message } from 'antd';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import request from '@/api/request';
import type { SharePageVO } from '@/types';

const { Title, Text } = Typography;

const SharePagePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const theme = useThemeStore((s) => s.currentTheme);
  const { isAuthenticated } = useAuthStore();
  const [page, setPage] = useState<SharePageVO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request
      .get<never, SharePageVO>(`/share/pages/${id}`)
      .then(setPage)
      .catch(() => message.error('页面不存在或无法访问'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bgPrimary }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!page) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bgPrimary }}>
        <Empty description="页面不存在" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: theme.bgPrimary, fontFamily: theme.fontFamily }}>
      <div
        style={{
          padding: '16px 32px',
          borderBottom: `1px solid ${theme.borderColor}`,
          background: theme.bgSecondary,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, color: theme.textPrimary }}>{page.name}</Title>
          <Text style={{ color: theme.textSecondary, fontSize: 12 }}>分享预览 · 只读模式</Text>
        </div>
        {!isAuthenticated && (
          <Link to="/login">
            <Button type="primary">登录以使用评论功能</Button>
          </Link>
        )}
      </div>

      <div style={{ flex: 1, overflow: 'auto' }}>
        <iframe
          srcDoc={page.htmlContent}
          style={{
            width: '100%',
            height: 'calc(100vh - 80px)',
            border: 'none',
            background: '#fff',
          }}
          title={page.name}
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </div>
  );
};

export default SharePagePage;
