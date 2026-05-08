package com.protoflow.controller;

import com.protoflow.dto.AddMemberRequest;
import com.protoflow.dto.MemberVO;
import com.protoflow.entity.ProjectRole;
import com.protoflow.service.PermissionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    // ==================== 项目组成员管理 ====================

    @GetMapping("/api/project-groups/{groupId}/members")
    public ResponseEntity<List<MemberVO>> getGroupMembers(@PathVariable Long groupId) {
        Long userId = getCurrentUserId();
        requireGroupAdmin(userId, groupId);
        return ResponseEntity.ok(permissionService.getGroupMembers(groupId));
    }

    @PostMapping("/api/project-groups/{groupId}/members")
    public ResponseEntity<Void> addGroupMember(
            @PathVariable Long groupId,
            @Valid @RequestBody AddMemberRequest request) {
        Long userId = getCurrentUserId();
        requireGroupAdmin(userId, groupId);
        permissionService.addGroupMember(groupId, request.userId(),
                ProjectRole.valueOf(request.role()), userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/api/project-groups/{groupId}/members/{targetUserId}")
    public ResponseEntity<Void> updateGroupMemberRole(
            @PathVariable Long groupId,
            @PathVariable Long targetUserId,
            @Valid @RequestBody AddMemberRequest request) {
        Long userId = getCurrentUserId();
        requireGroupAdmin(userId, groupId);
        permissionService.updateGroupMemberRole(groupId, targetUserId,
                ProjectRole.valueOf(request.role()), userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/api/project-groups/{groupId}/members/{targetUserId}")
    public ResponseEntity<Void> removeGroupMember(
            @PathVariable Long groupId,
            @PathVariable Long targetUserId) {
        Long userId = getCurrentUserId();
        requireGroupAdmin(userId, groupId);
        permissionService.removeGroupMember(groupId, targetUserId);
        return ResponseEntity.ok().build();
    }

    // ==================== 项目成员管理 ====================

    @GetMapping("/api/projects/{projectId}/members")
    public ResponseEntity<List<MemberVO>> getProjectMembers(@PathVariable Long projectId) {
        Long userId = getCurrentUserId();
        requireProjectAdmin(userId, projectId);
        return ResponseEntity.ok(permissionService.getProjectMembers(projectId));
    }

    @PostMapping("/api/projects/{projectId}/members")
    public ResponseEntity<Void> addProjectMember(
            @PathVariable Long projectId,
            @Valid @RequestBody AddMemberRequest request) {
        Long userId = getCurrentUserId();
        requireProjectAdmin(userId, projectId);
        permissionService.addProjectMember(projectId, request.userId(),
                ProjectRole.valueOf(request.role()), userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/api/projects/{projectId}/members/{targetUserId}")
    public ResponseEntity<Void> updateProjectMemberRole(
            @PathVariable Long projectId,
            @PathVariable Long targetUserId,
            @Valid @RequestBody AddMemberRequest request) {
        Long userId = getCurrentUserId();
        requireProjectAdmin(userId, projectId);
        permissionService.updateProjectMemberRole(projectId, targetUserId,
                ProjectRole.valueOf(request.role()), userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/api/projects/{projectId}/members/{targetUserId}")
    public ResponseEntity<Void> removeProjectMember(
            @PathVariable Long projectId,
            @PathVariable Long targetUserId) {
        Long userId = getCurrentUserId();
        requireProjectAdmin(userId, projectId);
        permissionService.removeProjectMember(projectId, targetUserId);
        return ResponseEntity.ok().build();
    }

    // ==================== 用户角色管理（超级管理员） ====================

    @GetMapping("/api/users/{userId}/roles")
    public ResponseEntity<List<MemberVO>> getUserRoles(@PathVariable Long userId) {
        requireSuperAdmin();
        return ResponseEntity.ok(permissionService.getUserRolesAsVO(userId));
    }

    @PostMapping("/api/users/{userId}/roles")
    public ResponseEntity<Void> assignRole(
            @PathVariable Long userId,
            @Valid @RequestBody AddMemberRequest request) {
        requireSuperAdmin();
        permissionService.assignRole(userId, request);
        return ResponseEntity.ok().build();
    }

    // ==================== 内部方法 ====================

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    private void requireSuperAdmin() {
        if (!permissionService.isSuperAdmin(getCurrentUserId())) {
            throw new com.protoflow.exception.AccessDeniedException("需要超级管理员权限");
        }
    }

    private void requireGroupAdmin(Long userId, Long groupId) {
        if (permissionService.isSuperAdmin(userId)) {
            return;
        }
        permissionService.checkGroupPermission(userId, groupId, ProjectRole.PROJECT_ADMIN);
    }

    private void requireProjectAdmin(Long userId, Long projectId) {
        if (permissionService.isSuperAdmin(userId)) {
            return;
        }
        permissionService.checkProjectPermission(userId, projectId, ProjectRole.PROJECT_ADMIN);
    }
}
