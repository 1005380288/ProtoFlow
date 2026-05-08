import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Spin, Empty, List, Button, message } from 'antd';
import { FileOutlined } from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import request from '@/api/request';
import type { ShareProjectVO } from '@/types';

const { Title, Text } = Typography;

const ShareProjectPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.currentTheme);
  const [project, setProject] = useState<ShareProjectVO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request
      .get<never, ShareProjectVO>(`/share/projects/${id}`)
      .then(setProject)
      .catch(() => message.error('项目不存在或无法访问'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bgPrimary }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: theme.bgPrimary }}>
        <Empty description="项目不存在" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: theme.bgPrimary, fontFamily: theme.fontFamily }}>
      <div style={{ padding: '32px 48px', maxWidth: 800, margin: '0 auto' }}>
        <Title level={2} style={{ color: theme.textPrimary }}>{project.name}</Title>
        <Text style={{ color: theme.textSecondary }}>分享预览 · 只读模式</Text>

        <List
          style={{ marginTop: 24 }}
          dataSource={project.pages}
          renderItem={(page) => (
            <List.Item
              actions={[
                <Button type="link" onClick={() => navigate(`/share/pages/${page.id}`)}>
                  查看
                </Button>,
              ]}
            >
              <List.Item.Meta
                avatar={<FileOutlined style={{ fontSize: 20, color: theme.colorPrimary }} />}
                title={<span style={{ color: theme.textPrimary }}>{page.name}</span>}
              />
            </List.Item>
          )}
        />
      </div>
    </div>
  );
};

export default ShareProjectPage;
