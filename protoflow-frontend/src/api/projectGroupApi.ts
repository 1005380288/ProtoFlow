import request from './request';
import type {
  ProjectGroupVO,
  ProjectGroupDetailVO,
  CreateGroupDTO,
  UpdateGroupDTO,
} from '@/types';

export const projectGroupApi = {
  listAll(keyword?: string) {
    return request.get<never, ProjectGroupVO[]>('/project-groups', {
      params: keyword ? { keyword } : undefined,
    });
  },

  getDetail(id: number) {
    return request.get<never, ProjectGroupDetailVO>(`/project-groups/${id}`);
  },

  create(data: CreateGroupDTO) {
    return request.post<never, ProjectGroupVO>('/project-groups', data);
  },

  update(id: number, data: UpdateGroupDTO) {
    return request.put<never, ProjectGroupVO>(`/project-groups/${id}`, data);
  },

  remove(id: number) {
    return request.delete<never, void>(`/project-groups/${id}`);
  },
};
