import request from './request';
import type {
  LoginResponse,
  RegisterRequest,
  LoginRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UserVO,
} from '@/types';

export const authApi = {
  register(data: RegisterRequest) {
    return request.post<never, void>('/auth/register', data);
  },

  login(data: LoginRequest) {
    return request.post<never, LoginResponse>('/auth/login', data);
  },

  forgotPassword(data: ForgotPasswordRequest) {
    return request.post<never, void>('/auth/forgot-password', data);
  },

  resetPassword(data: ResetPasswordRequest) {
    return request.post<never, void>('/auth/reset-password', data);
  },

  getCurrentUser() {
    return request.get<never, UserVO>('/auth/me');
  },

  getMyRoles() {
    return request.get<never, import('@/types').UserRoleVO[]>('/auth/me/roles');
  },
};
