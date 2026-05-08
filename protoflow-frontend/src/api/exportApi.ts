import request from './request';

export const exportApi = {
  exportPage(id: number) {
    return request.get<never, Blob>(`/pages/${id}/export`, {
      responseType: 'blob',
    });
  },

  exportProject(id: number) {
    return request.get<never, Blob>(`/projects/${id}/export`, {
      responseType: 'blob',
    });
  },
};
