import { create } from 'zustand';
import { projectGroupApi } from '@/api/projectGroupApi';
import { projectApi } from '@/api/projectApi';
import type {
  ProjectGroupVO,
  ProjectGroupDetailVO,
  ProjectVO,
  CreateGroupDTO,
  UpdateGroupDTO,
  CreateProjectDTO,
  UpdateProjectDTO,
} from '@/types';

interface ProjectStore {
  groups: ProjectGroupVO[];
  currentGroup: ProjectGroupDetailVO | null;
  projects: ProjectVO[];
  searchKeyword: string;
  loading: boolean;

  fetchGroups: () => Promise<void>;
  searchGroups: (keyword: string) => Promise<void>;
  createGroup: (data: CreateGroupDTO) => Promise<void>;
  updateGroup: (id: number, data: UpdateGroupDTO) => Promise<void>;
  deleteGroup: (id: number) => Promise<void>;
  fetchGroupDetail: (id: number) => Promise<void>;
  fetchProjects: (groupId: number) => Promise<void>;
  createProject: (groupId: number, data: CreateProjectDTO) => Promise<void>;
  updateProject: (id: number, data: UpdateProjectDTO) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  groups: [],
  currentGroup: null,
  projects: [],
  searchKeyword: '',
  loading: false,

  async fetchGroups() {
    set({ loading: true });
    try {
      const groups = await projectGroupApi.listAll();
      set({ groups, searchKeyword: '' });
    } finally {
      set({ loading: false });
    }
  },

  async searchGroups(keyword: string) {
    set({ loading: true, searchKeyword: keyword });
    try {
      const groups = await projectGroupApi.listAll(keyword || undefined);
      set({ groups });
    } finally {
      set({ loading: false });
    }
  },

  async createGroup(data: CreateGroupDTO) {
    await projectGroupApi.create(data);
    const { searchKeyword } = get();
    await get().searchGroups(searchKeyword);
  },

  async updateGroup(id: number, data: UpdateGroupDTO) {
    await projectGroupApi.update(id, data);
    const { searchKeyword } = get();
    await get().searchGroups(searchKeyword);
  },

  async deleteGroup(id: number) {
    await projectGroupApi.remove(id);
    const { searchKeyword } = get();
    await get().searchGroups(searchKeyword);
  },

  async fetchGroupDetail(id: number) {
    const detail = await projectGroupApi.getDetail(id);
    set({ currentGroup: detail });
  },

  async fetchProjects(groupId: number) {
    const projects = await projectApi.listByGroup(groupId);
    set({ projects });
  },

  async createProject(groupId: number, data: CreateProjectDTO) {
    await projectApi.create(groupId, data);
    await get().fetchProjects(groupId);
  },

  async updateProject(id: number, data: UpdateProjectDTO) {
    await projectApi.update(id, data);
    const { currentGroup } = get();
    if (currentGroup) {
      await get().fetchProjects(currentGroup.id);
    }
  },

  async deleteProject(id: number) {
    await projectApi.remove(id);
    const { currentGroup } = get();
    if (currentGroup) {
      await get().fetchProjects(currentGroup.id);
    }
  },
}));
