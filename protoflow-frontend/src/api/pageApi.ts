import request from './request';
import type {
  PageVO,
  PageDetailVO,
  CreatePageDTO,
  UpdatePageDTO,
} from '@/types';

export const pageApi = {
  listByProject(projectId: number) {
    return request.get<never, PageVO[]>(`/projects/${projectId}/pages`);
  },

  getDetail(id: number) {
    return request.get<never, PageDetailVO>(`/pages/${id}`);
  },

  create(projectId: number, data: CreatePageDTO) {
    return request.post<never, PageDetailVO>(`/projects/${projectId}/pages`, data);
  },

  importHtml(projectId: number, file: File, folderId?: number) {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId != null) {
      formData.append('folderId', String(folderId));
    }
    return request.post<never, PageDetailVO>(
      `/projects/${projectId}/pages/import`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  update(id: number, data: UpdatePageDTO) {
    return request.put<never, PageDetailVO>(`/pages/${id}`, data);
  },

  copy(id: number) {
    return request.post<never, PageDetailVO>(`/pages/${id}/copy`);
  },

  remove(id: number) {
    return request.delete<never, void>(`/pages/${id}`);
  },
};
