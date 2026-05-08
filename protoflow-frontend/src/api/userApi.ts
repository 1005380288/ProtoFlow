import request from './request';
import type {
  UserVO,
  UpdateUserRequest,
  UpdateUserStatusRequest,
  ResetUserPasswordRequest,
  PagedResponse,
} from '@/types';

export const userApi = {
  listUsers(params: { keyword?: string; page?: number; size?: number }) {
    return request.get<never, PagedResponse<UserVO>>('/users', { params });
  },

  createUser(data: { username: string; email: string; password: string }) {
    return request.post<never, UserVO>('/users', data);
  },

  updateUser(id: number, data: UpdateUserRequest) {
    return request.put<never, UserVO>(`/users/${id}`, data);
  },

  updateUserStatus(id: number, data: UpdateUserStatusRequest) {
    return request.put<never, void>(`/users/${id}/status`, data);
  },

  resetUserPassword(id: number, data: ResetUserPasswordRequest) {
    return request.put<never, void>(`/users/${id}/reset-password`, data);
  },

  searchByEmail(email: string) {
    return request.get<never, UserVO>(`/users/search`, { params: { email } })
      .then((user) => [user])
      .catch(() => [] as UserVO[]);
  },

  searchUsers(keyword: string) {
    return request.get<never, UserVO[]>('/users/search-all', { params: { keyword } })
      .catch(() => [] as UserVO[]);
  },

  deleteUser(id: number) {
    return request.delete<never, void>(`/users/${id}`);
  },
};
