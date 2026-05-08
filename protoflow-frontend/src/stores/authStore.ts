import { create } from 'zustand';
import { authApi } from '@/api/authApi';
import { permissionApi } from '@/api/permissionApi';
import type { UserVO, UserRoleVO } from '@/types';

const ROLE_LEVEL: Record<string, number> = {
  VIEWER: 0,
  EDITOR: 1,
  PROJECT_ADMIN: 2,
};

interface AuthState {
  token: string | null;
  user: UserVO | null;
  groupRoles: { projectGroupId: number; role: string }[];
  projectRoles: { projectId: number; role: string }[];
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchCurrentUser: () => Promise<void>;
  fetchRoles: () => Promise<void>;

  getEffectiveProjectRole: (projectId: number, projectGroupId: number) => string | null;
  getGroupRole: (groupId: number) => string | null;
  hasProjectPermission: (projectId: number, projectGroupId: number, minimumRole: string) => boolean;
}

// 从 localStorage 恢复 token
const savedToken = typeof window !== 'undefined' ? localStorage.getItem('protoflow-token') : null;

export const useAuthStore = create<AuthState>((set, get) => ({
  token: savedToken,
  user: null,
  groupRoles: [],
  projectRoles: [],
  isAuthenticated: !!savedToken,

  async login(email: string, password: string) {
    const res = await authApi.login({ email, password });
    localStorage.setItem('protoflow-token', res.token);
    set({ token: res.token, user: res.user, isAuthenticated: true });
    // 登录后获取角色信息（不阻塞登录流程）
    get().fetchRoles().catch(() => {});
  },

  async register(username: string, email: string, password: string) {
    await authApi.register({ username, email, password });
  },

  logout() {
    localStorage.removeItem('protoflow-token');
    set({
      token: null,
      user: null,
      groupRoles: [],
      projectRoles: [],
      isAuthenticated: false,
    });
  },

  async fetchCurrentUser() {
    try {
      const user = await authApi.getCurrentUser();
      set({ user, isAuthenticated: true });
    } catch {
      set({ token: null, user: null, isAuthenticated: false });
      localStorage.removeItem('protoflow-token');
    }
  },

  async fetchRoles() {
    const { user } = get();
    if (!user) return;
    try {
      const roles: UserRoleVO[] = await authApi.getMyRoles();
      const groupRoles: { projectGroupId: number; role: string }[] = [];
      const projectRoles: { projectId: number; role: string }[] = [];
      for (const r of roles) {
        if (r.projectId != null) {
          projectRoles.push({ projectId: r.projectId, role: r.role });
        } else if (r.projectGroupId != null) {
          groupRoles.push({ projectGroupId: r.projectGroupId, role: r.role });
        }
      }
      set({ groupRoles, projectRoles });
    } catch {
      // 非超级管理员可能无权访问自己的角色列表，忽略
    }
  },

  getEffectiveProjectRole(projectId: number, projectGroupId: number) {
    const { user, projectRoles, groupRoles } = get();
    if (user?.globalRole === 'SUPER_ADMIN') return 'SUPER_ADMIN';
    const pr = projectRoles.find((r) => r.projectId === projectId);
    if (pr) return pr.role;
    const gr = groupRoles.find((r) => r.projectGroupId === projectGroupId);
    if (gr) return gr.role;
    return null;
  },

  getGroupRole(groupId: number) {
    const { user, groupRoles } = get();
    if (user?.globalRole === 'SUPER_ADMIN') return 'SUPER_ADMIN';
    const gr = groupRoles.find((r) => r.projectGroupId === groupId);
    return gr ? gr.role : null;
  },

  hasProjectPermission(projectId: number, projectGroupId: number, minimumRole: string) {
    const role = get().getEffectiveProjectRole(projectId, projectGroupId);
    if (!role) return false;
    if (role === 'SUPER_ADMIN') return true;
    const roleLevel = ROLE_LEVEL[role] ?? -1;
    const requiredLevel = ROLE_LEVEL[minimumRole] ?? 999;
    return roleLevel >= requiredLevel;
  },
}));
