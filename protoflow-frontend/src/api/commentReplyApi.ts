import request from './request';
import type { CommentReplyVO, CreateCommentReplyDTO } from '@/types';

export const commentReplyApi = {
  listByComment(commentId: number) {
    return request.get<never, CommentReplyVO[]>(`/comments/${commentId}/replies`);
  },

  create(commentId: number, data: CreateCommentReplyDTO) {
    return request.post<never, CommentReplyVO>(`/comments/${commentId}/replies`, data);
  },
};
