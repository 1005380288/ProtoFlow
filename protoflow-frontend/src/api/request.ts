import axios from 'axios';
import { message } from 'antd';

const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：自动添加 JWT token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('protoflow-token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const errorMsg = data?.message || data?.error;

      switch (status) {
        case 400:
          message.error(errorMsg || '请求参数错误');
          break;
        case 401: {
          // 只有在非登录页面时才跳转
          const isAuthPath = window.location.pathname.startsWith('/login')
            || window.location.pathname.startsWith('/register')
            || window.location.pathname.startsWith('/forgot-password');
          if (!isAuthPath) {
            message.error(errorMsg || '请重新登录');
            localStorage.removeItem('protoflow-token');
            window.location.href = '/login';
          }
          break;
        }
        case 403:
          message.error(errorMsg || '无权限执行该操作');
          break;
        case 404:
          message.error(errorMsg || '资源不存在');
          break;
        case 409:
          message.error(errorMsg || '操作冲突');
          break;
        case 500:
          message.error('服务器异常，请稍后重试');
          break;
        default:
          message.error(errorMsg || `请求失败 (${status})`);
      }
    } else if (error.request) {
      message.error('网络连接失败，请检查网络');
    } else {
      message.error('请求发送失败');
    }

    return Promise.reject(error);
  }
);

export default request;
