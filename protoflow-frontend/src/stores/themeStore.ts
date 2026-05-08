import { create } from 'zustand';
import { themes, setActiveTheme } from '@/styles/theme';
import type { ThemeConfig } from '@/styles/theme';

interface ThemeStore {
  currentTheme: ThemeConfig;
  setTheme: (key: string) => void;
}

// 从 localStorage 恢复主题
const savedThemeKey = typeof window !== 'undefined'
  ? localStorage.getItem('protoflow-theme') || 'dark'
  : 'dark';
setActiveTheme(savedThemeKey);

export const useThemeStore = create<ThemeStore>((set) => ({
  currentTheme: themes[savedThemeKey] || themes.dark,

  setTheme(key: string) {
    const t = themes[key] || themes.dark;
    setActiveTheme(key);
    localStorage.setItem('protoflow-theme', key);
    set({ currentTheme: t });
  },
}));
