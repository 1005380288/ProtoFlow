import React from 'react';
import { Dropdown, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import { BgColorsOutlined } from '@ant-design/icons';
import { useThemeStore } from '@/stores/themeStore';
import { themes } from '@/styles/theme';

const colorDots: Record<string, string> = {
  dark: '#7c5cfc',
  light: '#6c5ce7',
  blue: '#5090d3',
  green: '#4caf50',
};

const ThemeSwitcher: React.FC = () => {
  const { currentTheme, setTheme } = useThemeStore();

  const items: MenuProps['items'] = Object.values(themes).map((t) => ({
    key: t.key,
    label: (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: colorDots[t.key] || t.colorPrimary,
            border: currentTheme.key === t.key ? '2px solid #fff' : '2px solid transparent',
            boxShadow: currentTheme.key === t.key ? `0 0 6px ${t.colorPrimary}` : 'none',
          }}
        />
        <span>{t.name}</span>
        {currentTheme.key === t.key && <span style={{ marginLeft: 'auto', fontSize: 12 }}>✓</span>}
      </div>
    ),
    onClick: () => setTheme(t.key),
  }));

  return (
    <Tooltip title="切换主题">
      <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: currentTheme.textSecondary,
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = currentTheme.colorPrimary; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = currentTheme.textSecondary; }}
        >
          <BgColorsOutlined style={{ fontSize: 18 }} />
        </div>
      </Dropdown>
    </Tooltip>
  );
};

export default ThemeSwitcher;
