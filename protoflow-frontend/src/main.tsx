import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useThemeStore } from './stores/themeStore';
import App from './App';
import './index.css';

function Root() {
  const { currentTheme } = useThemeStore();

  return (
    <ConfigProvider
      theme={{
        algorithm: currentTheme.isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: currentTheme.colorPrimary,
          colorLink: currentTheme.colorSecondary,
          colorBgContainer: currentTheme.bgCard,
          colorBgElevated: currentTheme.bgSecondary,
          colorBgLayout: currentTheme.bgPrimary,
          colorBorder: currentTheme.borderColor,
          colorText: currentTheme.textPrimary,
          colorTextSecondary: currentTheme.textSecondary,
          fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          borderRadius: 10,
        },
        components: {
          Button: {
            primaryShadow: `0 2px 8px ${currentTheme.colorPrimary}55`,
          },
          Card: {
            colorBgContainer: currentTheme.bgCard,
          },
          Modal: {
            colorBgElevated: currentTheme.bgSecondary,
          },
          Input: {
            colorBgContainer: currentTheme.isDark ? currentTheme.bgPrimary : '#ffffff',
          },
          Select: {
            colorBgContainer: currentTheme.isDark ? currentTheme.bgPrimary : '#ffffff',
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </StrictMode>
);
