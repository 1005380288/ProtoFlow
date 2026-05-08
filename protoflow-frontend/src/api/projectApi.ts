import request from './request';
import type {
  ProjectVO,
  CreateProjectDTO,
  UpdateProjectDTO,
} from '@/types';

export const projectApi = {
  listByGroup(groupId: number) {
    return request.get<never, ProjectVO[]>(`/project-groups/${groupId}/projects`);
  },

  getDetail(id: number) {
    return request.get<never, ProjectVO>(`/projects/${id}`);
  },

  create(groupId: number, data: CreateProjectDTO) {
    return request.post<never, ProjectVO>(`/project-groups/${groupId}/projects`, data);
  },

  update(id: number, data: UpdateProjectDTO) {
    return request.put<never, ProjectVO>(`/projects/${id}`, data);
  },

  remove(id: number) {
    return request.delete<never, void>(`/projects/${id}`);
  },
};
