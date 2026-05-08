package com.protoflow.controller;

import com.protoflow.dto.*;
import com.protoflow.service.PermissionService;
import com.protoflow.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final PermissionService permissionService;

    @GetMapping
    public ResponseEntity<Page<UserVO>> listUsers(
            @RequestParam(required = false) String keyword,
            Pageable pageable) {
        requireSuperAdmin();
        return ResponseEntity.ok(userService.listUsers(keyword, pageable));
    }

    @PostMapping
    public ResponseEntity<UserVO> createUser(@Valid @RequestBody RegisterRequest request) {
        requireSuperAdmin();
        UserVO user = userService.createUser(request.username(), request.email(), request.password());
        return ResponseEntity.ok(user);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserVO> updateUser(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request) {
        // 本人或 SUPER_ADMIN 可更新
        Long currentUserId = getCurrentUserId();
        if (!currentUserId.equals(id) && !permissionService.isSuperAdmin(currentUserId)) {
            throw new com.protoflow.exception.AccessDeniedException("权限不足");
        }
        return ResponseEntity.ok(userService.updateUser(id, request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Void> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request) {
        requireSuperAdmin();
        userService.updateUserStatus(id, request.enabled(), getCurrentUserId());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/reset-password")
    public ResponseEntity<Void> resetUserPassword(
            @PathVariable Long id,
            @Valid @RequestBody ResetUserPasswordRequest request) {
        requireSuperAdmin();
        userService.resetUserPassword(id, request.newPassword());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/search")
    public ResponseEntity<UserVO> searchByEmail(@RequestParam String email) {
        return userService.searchByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search-all")
    public ResponseEntity<java.util.List<UserVO>> searchUsers(@RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(userService.searchUsers(keyword));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        requireSuperAdmin();
        userService.deleteUser(id, getCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (Long) auth.getPrincipal();
    }

    private void requireSuperAdmin() {
        if (!permissionService.isSuperAdmin(getCurrentUserId())) {
            throw new com.protoflow.exception.AccessDeniedException("需要超级管理员权限");
        }
    }
}
