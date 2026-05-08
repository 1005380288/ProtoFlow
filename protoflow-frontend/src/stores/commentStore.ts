import { create } from 'zustand';
import { commentApi } from '@/api/commentApi';
import type { CommentVO, CreateCommentDTO } from '@/types';

interface CommentStore {
  comments: CommentVO[];
  selectedCommentId: number | null;
  isCommentMode: boolean;
  isSidebarOpen: boolean;
  filterStatus: 'all' | 'unresolved' | 'resolved';

  fetchComments: (pageId: number) => Promise<void>;
  addComment: (pageId: number, data: CreateCommentDTO) => Promise<void>;
  resolveComment: (id: number) => Promise<void>;
  unresolveComment: (id: number) => Promise<void>;
  deleteComment: (id: number) => Promise<void>;
  selectComment: (id: number | null) => void;
  toggleCommentMode: () => void;
  toggleSidebar: () => void;
  setFilterStatus: (status: 'all' | 'unresolved' | 'resolved') => void;
  updateCommentPosition: (id: number, positionX: number, positionY: number) => Promise<void>;
}

export const useCommentStore = create<CommentStore>((set, get) => ({
  comments: [],
  selectedCommentId: null,
  isCommentMode: false,
  isSidebarOpen: false,
  filterStatus: 'all',

  async fetchComments(pageId: number) {
    const comments = await commentApi.listByPage(pageId);
    set({ comments });
  },

  async addComment(pageId: number, data: CreateCommentDTO) {
    const comment = await commentApi.create(pageId, data);
    set((state) => ({ comments: [comment, ...state.comments] }));
  },

  async resolveComment(id: number) {
    const updated = await commentApi.resolve(id);
    set((state) => ({
      comments: state.comments.map((c) => (c.id === id ? updated : c)),
    }));
  },

  async unresolveComment(id: number) {
    const updated = await commentApi.unresolve(id);
    set((state) => ({
      comments: state.comments.map((c) => (c.id === id ? updated : c)),
    }));
  },

  async deleteComment(id: number) {
    await commentApi.remove(id);
    set((state) => ({
      comments: state.comments.filter((c) => c.id !== id),
      selectedCommentId: state.selectedCommentId === id ? null : state.selectedCommentId,
    }));
  },

  selectComment(id: number | null) {
    set({ selectedCommentId: id });
  },

  toggleCommentMode() {
    set((state) => ({ isCommentMode: !state.isCommentMode }));
  },

  toggleSidebar() {
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen }));
  },

  setFilterStatus(status: 'all' | 'unresolved' | 'resolved') {
    set({ filterStatus: status });
  },

  async updateCommentPosition(id: number, positionX: number, positionY: number) {
    const updated = await commentApi.updatePosition(id, positionX, positionY);
    set((state) => ({
      comments: state.comments.map((c) => (c.id === id ? updated : c)),
    }));
  },
}));
