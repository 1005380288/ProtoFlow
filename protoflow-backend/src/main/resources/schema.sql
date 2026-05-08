-- ProtoFlow 数据库初始化脚本
-- 如果使用 JPA ddl-auto: update，此文件可选，JPA 会自动建表

CREATE DATABASE IF NOT EXISTS protoflow DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE protoflow;

-- 项目组
CREATE TABLE IF NOT EXISTS project_group (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_project_group_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 项目
CREATE TABLE IF NOT EXISTS project (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    group_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_project_group_id (group_id),
    FOREIGN KEY (group_id) REFERENCES project_group(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 文件夹
CREATE TABLE IF NOT EXISTS folder (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    project_id BIGINT NOT NULL,
    parent_id BIGINT,
    order_index INT DEFAULT 0,
    INDEX idx_folder_project_id (project_id),
    INDEX idx_folder_parent_id (parent_id),
    FOREIGN KEY (project_id) REFERENCES project(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES folder(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 页面
CREATE TABLE IF NOT EXISTS page (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    project_id BIGINT NOT NULL,
    folder_id BIGINT,
    html_content LONGTEXT,
    order_index INT DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_page_project_id (project_id),
    INDEX idx_page_folder_id (folder_id),
    FOREIGN KEY (project_id) REFERENCES project(id) ON DELETE CASCADE,
    FOREIGN KEY (folder_id) REFERENCES folder(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 事件绑定
CREATE TABLE IF NOT EXISTS event_binding (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    page_id BIGINT NOT NULL,
    element_selector VARCHAR(500) NOT NULL,
    event_type VARCHAR(20) NOT NULL,
    target_page_id BIGINT NOT NULL,
    INDEX idx_event_binding_page_id (page_id),
    INDEX idx_event_binding_target_page_id (target_page_id),
    FOREIGN KEY (page_id) REFERENCES page(id) ON DELETE CASCADE,
    FOREIGN KEY (target_page_id) REFERENCES page(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评论表
CREATE TABLE IF NOT EXISTS comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    page_id BIGINT NOT NULL,
    author_name VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    position_x DOUBLE NOT NULL,
    position_y DOUBLE NOT NULL,
    resolved BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX idx_comment_page_id (page_id),
    FOREIGN KEY (page_id) REFERENCES page(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 评论回复表
CREATE TABLE IF NOT EXISTS comment_reply (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    comment_id BIGINT NOT NULL,
    author_name VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    INDEX idx_comment_reply_comment_id (comment_id),
    FOREIGN KEY (comment_id) REFERENCES comment(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户表
CREATE TABLE IF NOT EXISTS `user` (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    global_role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at DATETIME NOT NULL,
    UNIQUE INDEX uk_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户角色关联表（项目组继承 + 项目级别覆盖）
CREATE TABLE IF NOT EXISTS user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    project_group_id BIGINT,
    project_id BIGINT,
    role VARCHAR(20) NOT NULL,
    UNIQUE INDEX uk_user_group (user_id, project_group_id),
    UNIQUE INDEX uk_user_project (user_id, project_id),
    INDEX idx_ur_user_id (user_id),
    INDEX idx_ur_group_id (project_group_id),
    INDEX idx_ur_project_id (project_id),
    FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE,
    FOREIGN KEY (project_group_id) REFERENCES project_group(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES project(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 密码重置令牌表
CREATE TABLE IF NOT EXISTS password_reset_token (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    verification_code VARCHAR(6) NOT NULL,
    expires_at DATETIME NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    INDEX idx_prt_user_id (user_id),
    FOREIGN KEY (user_id) REFERENCES `user`(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 初始超级管理员（密码为 BCrypt 加密后的 "admin123"）
INSERT INTO `user` (username, email, password, enabled, global_role, created_at)
SELECT 'admin', 'admin@protoflow.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', TRUE, 'SUPER_ADMIN', NOW()
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `user` WHERE email = 'admin@protoflow.com');
