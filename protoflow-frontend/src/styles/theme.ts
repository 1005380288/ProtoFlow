export interface ThemeConfig {
  key: string;
  name: string;
  isDark: boolean;
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  colorPrimary: string;
  colorSecondary: string;
  textPrimary: string;
  textSecondary: string;
  borderColor: string;
  fontFamily: string;
  gradients: string[];
}

export const themes: Record<string, ThemeConfig> = {
  dark: {
    key: 'dark',
    name: '暗夜紫',
    isDark: true,
    bgPrimary: '#1e1e2e',
    bgSecondary: '#252536',
    bgCard: '#2a2a3d',
    colorPrimary: '#7c5cfc',
    colorSecondary: '#4488ff',
    textPrimary: '#ffffff',
    textSecondary: '#a0a0b0',
    borderColor: '#3a3a4d',
    fontFamily: "'DM Sans', sans-serif",
    gradients: [
      'linear-gradient(135deg, #7c5cfc, #4488ff)',
      'linear-gradient(135deg, #ff6b6b, #ffa500)',
      'linear-gradient(135deg, #00c9a7, #00d4ff)',
      'linear-gradient(135deg, #f093fb, #f5576c)',
    ],
  },
  light: {
    key: 'light',
    name: '明亮白',
    isDark: false,
    bgPrimary: '#f0f2f5',
    bgSecondary: '#ffffff',
    bgCard: '#ffffff',
    colorPrimary: '#6c5ce7',
    colorSecondary: '#0984e3',
    textPrimary: '#1a1a2e',
    textSecondary: '#6b7280',
    borderColor: '#e5e7eb',
    fontFamily: "'DM Sans', sans-serif",
    gradients: [
      'linear-gradient(135deg, #6c5ce7, #0984e3)',
      'linear-gradient(135deg, #e17055, #fdcb6e)',
      'linear-gradient(135deg, #00b894, #00cec9)',
      'linear-gradient(135deg, #e84393, #fd79a8)',
    ],
  },
  blue: {
    key: 'blue',
    name: '深海蓝',
    isDark: true,
    bgPrimary: '#0a1929',
    bgSecondary: '#0d2137',
    bgCard: '#112a45',
    colorPrimary: '#5090d3',
    colorSecondary: '#66b2ff',
    textPrimary: '#e3f2fd',
    textSecondary: '#8eaccd',
    borderColor: '#1e3a5f',
    fontFamily: "'DM Sans', sans-serif",
    gradients: [
      'linear-gradient(135deg, #5090d3, #66b2ff)',
      'linear-gradient(135deg, #f48fb1, #ce93d8)',
      'linear-gradient(135deg, #4db6ac, #80cbc4)',
      'linear-gradient(135deg, #ffb74d, #ff8a65)',
    ],
  },
  green: {
    key: 'green',
    name: '森林绿',
    isDark: true,
    bgPrimary: '#1a2e1a',
    bgSecondary: '#223322',
    bgCard: '#2a3d2a',
    colorPrimary: '#4caf50',
    colorSecondary: '#81c784',
    textPrimary: '#e8f5e9',
    textSecondary: '#a5c9a7',
    borderColor: '#3a4d3a',
    fontFamily: "'DM Sans', sans-serif",
    gradients: [
      'linear-gradient(135deg, #4caf50, #81c784)',
      'linear-gradient(135deg, #ff7043, #ffab91)',
      'linear-gradient(135deg, #29b6f6, #4fc3f7)',
      'linear-gradient(135deg, #ab47bc, #ce93d8)',
    ],
  },
};

// 默认导出当前主题（运行时会被 themeStore 覆盖）
export let theme: ThemeConfig = themes.dark;

export function setActiveTheme(key: string) {
  theme = themes[key] || themes.dark;
}
