import request from './request';
import type { MemberVO, AddMemberRequest, UserRoleVO, AssignRoleRequest } from '@/types';

export const permissionApi = {
  // 项目组成员管理
  getGroupMembers(groupId: number) {
    return request.get<never, MemberVO[]>(`/project-groups/${groupId}/members`);
  },

  addGroupMember(groupId: number, data: AddMemberRequest) {
    return request.post<never, void>(`/project-groups/${groupId}/members`, data);
  },

  updateGroupMemberRole(groupId: number, userId: number, data: { role: string }) {
    return request.put<never, void>(`/project-groups/${groupId}/members/${userId}`, data);
  },

  removeGroupMember(groupId: number, userId: number) {
    return request.delete<never, void>(`/project-groups/${groupId}/members/${userId}`);
  },

  // 项目成员管理
  getProjectMembers(projectId: number) {
    return request.get<never, MemberVO[]>(`/projects/${projectId}/members`);
  },

  addProjectMember(projectId: number, data: AddMemberRequest) {
    return request.post<never, void>(`/projects/${projectId}/members`, data);
  },

  updateProjectMemberRole(projectId: number, userId: number, data: { role: string }) {
    return request.put<never, void>(`/projects/${projectId}/members/${userId}`, data);
  },

  removeProjectMember(projectId: number, userId: number) {
    return request.delete<never, void>(`/projects/${projectId}/members/${userId}`);
  },

  // 用户角色查询/分配
  getUserRoles(userId: number) {
    return request.get<never, UserRoleVO[]>(`/users/${userId}/roles`);
  },

  assignUserRole(userId: number, data: AssignRoleRequest) {
    return request.post<never, void>(`/users/${userId}/roles`, data);
  },
};
