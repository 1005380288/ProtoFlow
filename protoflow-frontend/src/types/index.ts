// ==================== Response VOs ====================

export interface ProjectGroupVO {
  id: number;
  name: string;
  description: string;
  projectCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectGroupDetailVO {
  id: number;
  name: string;
  description: string;
  projectCount: number;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectVO {
  id: number;
  name: string;
  groupId: number;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface FolderTreeVO {
  id: number;
  name: string;
  parentId: number | null;
  orderIndex: number;
  children: FolderTreeVO[];
  pages: PageVO[];
}

export interface PageVO {
  id: number;
  name: string;
  folderId: number | null;
  orderIndex: number;
}

export interface PageDetailVO {
  id: number;
  name: string;
  projectId: number;
  folderId: number | null;
  htmlContent: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventBindingVO {
  id: number;
  pageId: number;
  elementSelector: string;
  eventType: string;
  targetPageId: number;
  targetPageName: string;
}

// ==================== Request DTOs ====================

export interface CreateGroupDTO {
  name: string;
  description?: string;
}

export interface UpdateGroupDTO {
  name: string;
  description?: string;
}

export interface CreateProjectDTO {
  name: string;
}

export interface UpdateProjectDTO {
  name: string;
}

export interface CreateFolderDTO {
  name: string;
  parentId?: number | null;
}

export interface RenameFolderDTO {
  name: string;
}

export interface CreatePageDTO {
  name: string;
  folderId?: number | null;
}

export interface UpdatePageDTO {
  name?: string;
  htmlContent?: string;
}

export interface CreateEventBindingDTO {
  elementSelector: string;
  eventType: 'onClick' | 'onHover';
  targetPageId: number;
}

// ==================== Frontend-only Types ====================

export interface ElementInfo {
  tagName: string;
  className: string;
  textContent: string;
  cssSelector: string;
  rect: { top: number; left: number; width: number; height: number };
}

// ==================== Comment Types ====================

export interface CommentVO {
  id: number;
  pageId: number;
  authorName: string;
  content: string;
  positionX: number;
  positionY: number;
  resolved: boolean;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CommentReplyVO {
  id: number;
  commentId: number;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface CreateCommentDTO {
  authorName: string;
  content: string;
  positionX: number;
  positionY: number;
}

export interface CreateCommentReplyDTO {
  authorName: string;
  content: string;
}

// ==================== Auth Types ====================

export interface UserVO {
  id: number;
  username: string;
  email: string;
  avatarUrl: string | null;
  globalRole: 'USER' | 'SUPER_ADMIN';
  enabled: boolean;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: UserVO;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

export interface MemberVO {
  userId: number;
  username: string;
  email: string;
  role: string;
  source: 'direct' | 'inherited';
}

export interface AddMemberRequest {
  userId: number;
  role: string;
}

export interface UpdateUserRequest {
  username?: string;
  avatarUrl?: string;
}

export interface UpdateUserStatusRequest {
  enabled: boolean;
}

export interface ResetUserPasswordRequest {
  newPassword: string;
}

export interface UserRoleVO {
  projectGroupId: number | null;
  projectGroupName: string | null;
  projectId: number | null;
  projectName: string | null;
  role: string;
}

export interface AssignRoleRequest {
  projectGroupId?: number;
  projectId?: number;
  role: string;
}

export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// ==================== Share Types ====================

export interface ShareProjectVO {
  id: number;
  name: string;
  groupId: number;
  pages: PageVO[];
}

export interface SharePageVO {
  id: number;
  name: string;
  projectId: number;
  htmlContent: string;
}
