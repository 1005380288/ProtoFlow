import request from './request';
import type { CommentVO, CreateCommentDTO } from '@/types';

export const commentApi = {
  listByPage(pageId: number) {
    return request.get<never, CommentVO[]>(`/pages/${pageId}/comments`);
  },

  create(pageId: number, data: CreateCommentDTO) {
    return request.post<never, CommentVO>(`/pages/${pageId}/comments`, data);
  },

  resolve(id: number) {
    return request.patch<never, CommentVO>(`/comments/${id}/resolve`);
  },

  unresolve(id: number) {
    return request.patch<never, CommentVO>(`/comments/${id}/unresolve`);
  },

  remove(id: number) {
    return request.delete<never, void>(`/comments/${id}`);
  },

  updatePosition(id: number, positionX: number, positionY: number) {
    return request.patch<never, CommentVO>(`/comments/${id}/position`, { positionX, positionY });
  },
};
