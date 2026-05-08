import request from './request';
import type { FolderTreeVO, CreateFolderDTO, RenameFolderDTO } from '@/types';

export const folderApi = {
  getTree(projectId: number) {
    return request.get<never, FolderTreeVO[]>(`/projects/${projectId}/folders`);
  },

  create(projectId: number, data: CreateFolderDTO) {
    return request.post<never, FolderTreeVO>(`/projects/${projectId}/folders`, data);
  },

  rename(id: number, name: string) {
    return request.put<never, FolderTreeVO>(`/folders/${id}`, { name } as RenameFolderDTO);
  },

  remove(id: number) {
    return request.delete<never, void>(`/folders/${id}`);
  },
};
