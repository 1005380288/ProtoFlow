package com.protoflow.entity;

public enum ProjectRole {
    VIEWER,
    EDITOR,
    PROJECT_ADMIN;

    /**
     * 判断当前角色是否至少拥有 required 角色的权限。
     * 按 ordinal 从低到高：VIEWER(0) < EDITOR(1) < PROJECT_ADMIN(2)
     */
    public boolean hasAtLeast(ProjectRole required) {
        return this.ordinal() >= required.ordinal();
    }
}
