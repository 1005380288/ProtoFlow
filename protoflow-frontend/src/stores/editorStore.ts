import { create } from 'zustand';
import { folderApi } from '@/api/folderApi';
import { pageApi } from '@/api/pageApi';
import type { FolderTreeVO, PageVO, PageDetailVO } from '@/types';

interface EditorStore {
  currentProjectId: number | null;
  folders: FolderTreeVO[];
  pages: PageVO[];
  currentPage: PageDetailVO | null;
  htmlContent: string;
  splitRatio: number;
  isPreviewMode: boolean;

  fetchFileTree: (projectId: number) => Promise<void>;
  fetchPages: (projectId: number) => Promise<void>;
  selectPage: (pageId: number) => Promise<void>;
  updateHtmlContent: (content: string) => void;
  saveContent: () => Promise<void>;
  setSplitRatio: (ratio: number) => void;
  togglePreviewMode: () => void;
  setCurrentProjectId: (id: number) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  currentProjectId: null,
  folders: [],
  pages: [],
  currentPage: null,
  htmlContent: '',
  splitRatio: 50,
  isPreviewMode: false,

  async fetchFileTree(projectId: number) {
    const folders = await folderApi.getTree(projectId);
    set({ folders });
  },

  async fetchPages(projectId: number) {
    const pages = await pageApi.listByProject(projectId);
    set({ pages });
  },

  async selectPage(pageId: number) {
    const detail = await pageApi.getDetail(pageId);
    set({ currentPage: detail, htmlContent: detail.htmlContent || '' });
  },

  updateHtmlContent(content: string) {
    set({ htmlContent: content });
  },

  async saveContent() {
    const { currentPage, htmlContent } = get();
    if (!currentPage) return;
    const updated = await pageApi.update(currentPage.id, { htmlContent });
    set({ currentPage: updated });
  },

  setSplitRatio(ratio: number) {
    set({ splitRatio: ratio });
  },

  togglePreviewMode() {
    set((state) => ({ isPreviewMode: !state.isPreviewMode }));
  },

  setCurrentProjectId(id: number) {
    set({ currentProjectId: id });
  },
}));
