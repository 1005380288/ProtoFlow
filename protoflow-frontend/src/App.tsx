import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import ProjectGroupList from '@/pages/ProjectGroupList';
import ProjectGroupDetail from '@/pages/ProjectGroupDetail';
import ProjectEditor from '@/pages/ProjectEditor';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import UserManagementPage from '@/pages/UserManagementPage';
import ShareProjectPage from '@/pages/ShareProjectPage';
import SharePagePage from '@/pages/SharePagePage';

const App: React.FC = () => {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Routes>
        {/* 公开路由 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* 分享路由（无需登录） */}
        <Route path="/share/projects/:id" element={<ShareProjectPage />} />
        <Route path="/share/pages/:id" element={<SharePagePage />} />

        {/* 受保护路由 */}
        <Route path="/" element={<ProtectedRoute><ProjectGroupList /></ProtectedRoute>} />
        <Route path="/groups/:id" element={<ProtectedRoute><ProjectGroupDetail /></ProtectedRoute>} />
        <Route path="/projects/:id" element={<ProtectedRoute><ProjectEditor /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute><UserManagementPage /></ProtectedRoute>} />
      </Routes>
    </div>
  );
};

export default App;
