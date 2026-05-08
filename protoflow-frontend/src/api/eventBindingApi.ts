import request from './request';
import type { EventBindingVO, CreateEventBindingDTO } from '@/types';

export const eventBindingApi = {
  listByPage(pageId: number) {
    return request.get<never, EventBindingVO[]>(`/pages/${pageId}/event-bindings`);
  },

  create(pageId: number, data: CreateEventBindingDTO) {
    return request.post<never, EventBindingVO>(`/pages/${pageId}/event-bindings`, data);
  },

  remove(id: number) {
    return request.delete<never, void>(`/event-bindings/${id}`);
  },
};
