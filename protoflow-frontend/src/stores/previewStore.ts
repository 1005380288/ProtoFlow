import { create } from 'zustand';
import { eventBindingApi } from '@/api/eventBindingApi';
import type { ElementInfo, EventBindingVO, CreateEventBindingDTO } from '@/types';

interface PreviewStore {
  selectedElement: ElementInfo | null;
  eventBindings: EventBindingVO[];
  isPropertyPanelOpen: boolean;
  isElementSelectMode: boolean;

  selectElement: (info: ElementInfo) => void;
  deselectElement: () => void;
  fetchEventBindings: (pageId: number) => Promise<void>;
  addEventBinding: (pageId: number, data: CreateEventBindingDTO) => Promise<void>;
  deleteEventBinding: (id: number, pageId: number) => Promise<void>;
  toggleElementSelectMode: () => void;
}

export const usePreviewStore = create<PreviewStore>((set, get) => ({
  selectedElement: null,
  eventBindings: [],
  isPropertyPanelOpen: false,
  isElementSelectMode: false,

  selectElement(info: ElementInfo) {
    set({ selectedElement: info, isPropertyPanelOpen: true });
  },

  deselectElement() {
    set({ selectedElement: null, isPropertyPanelOpen: false });
  },

  async fetchEventBindings(pageId: number) {
    const eventBindings = await eventBindingApi.listByPage(pageId);
    set({ eventBindings });
  },

  async addEventBinding(pageId: number, data: CreateEventBindingDTO) {
    await eventBindingApi.create(pageId, data);
    await get().fetchEventBindings(pageId);
  },

  async deleteEventBinding(id: number, pageId: number) {
    await eventBindingApi.remove(id);
    await get().fetchEventBindings(pageId);
  },

  toggleElementSelectMode() {
    set((state) => ({ isElementSelectMode: !state.isElementSelectMode }));
  },
}));
