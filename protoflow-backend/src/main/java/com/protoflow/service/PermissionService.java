package com.protoflow.service;

import com.protoflow.dto.AddMemberRequest;
import com.protoflow.dto.MemberVO;
import com.protoflow.entity.*;
import com.protoflow.exception.AccessDeniedException;
import com.protoflow.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PermissionService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final ProjectRepository projectRepository;
    private final ProjectGroupRepository projectGroupRepository;

    // ==================== 角色查询 ====================

    public ProjectRole getEffectiveRole(Long userId, Long projectId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        if (user.getGlobalRole() == GlobalRole.SUPER_ADMIN) {
            return ProjectRole.PROJECT_ADMIN;
        }

        // 先查项目级别角色
        Optional<UserRole> projectRole = userRoleRepository.findByUserIdAndProjectId(userId, projectId);
        if (projectRole.isPresent()) {
            return projectRole.get().getRole();
        }

        // 再查项目组级别角色
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));
        Long groupId = project.getGroup().getId();
        Optional<UserRole> groupRole = userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, groupId);
        return groupRole.map(UserRole::getRole).orElse(null);
    }

    public ProjectRole getGroupRole(Long userId, Long projectGroupId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        if (user.getGlobalRole() == GlobalRole.SUPER_ADMIN) {
            return ProjectRole.PROJECT_ADMIN;
        }

        return userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, projectGroupId)
                .map(UserRole::getRole)
                .orElse(null);
    }

    public void checkProjectPermission(Long userId, Long projectId, ProjectRole minimumRole) {
        if (isSuperAdmin(userId)) {
            return;
        }
        ProjectRole effectiveRole = getEffectiveRole(userId, projectId);
        if (effectiveRole == null || !effectiveRole.hasAtLeast(minimumRole)) {
            throw new AccessDeniedException("权限不足");
        }
    }

    public void checkGroupPermission(Long userId, Long projectGroupId, ProjectRole minimumRole) {
        if (isSuperAdmin(userId)) {
            return;
        }
        ProjectRole groupRole = getGroupRole(userId, projectGroupId);
        if (groupRole == null || !groupRole.hasAtLeast(minimumRole)) {
            throw new AccessDeniedException("权限不足");
        }
    }

    public boolean isSuperAdmin(Long userId) {
        return userRepository.findById(userId)
                .map(user -> user.getGlobalRole() == GlobalRole.SUPER_ADMIN)
                .orElse(false);
    }

    public List<Long> getAccessibleGroupIds(Long userId) {
        if (isSuperAdmin(userId)) {
            return projectGroupRepository.findAll().stream()
                    .map(ProjectGroup::getId)
                    .collect(Collectors.toList());
        }

        List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
        Set<Long> groupIds = new HashSet<>();

        for (UserRole role : userRoles) {
            if (role.getProjectGroup() != null && role.getProject() == null) {
                // 项目组级别角色
                groupIds.add(role.getProjectGroup().getId());
            } else if (role.getProject() != null) {
                // 项目级别角色 → 该项目所属的项目组
                groupIds.add(role.getProject().getGroup().getId());
            }
        }

        return new ArrayList<>(groupIds);
    }

    public List<Long> getAccessibleProjectIds(Long userId, Long projectGroupId) {
        if (isSuperAdmin(userId)) {
            return projectRepository.findByGroupId(projectGroupId).stream()
                    .map(Project::getId)
                    .collect(Collectors.toList());
        }

        // 有项目组级别角色 → 返回该项目组下所有项目
        Optional<UserRole> groupRole = userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, projectGroupId);
        if (groupRole.isPresent()) {
            return projectRepository.findByGroupId(projectGroupId).stream()
                    .map(Project::getId)
                    .collect(Collectors.toList());
        }

        // 只有项目级别角色 → 仅返回有权限的项目
        List<UserRole> userRoles = userRoleRepository.findByUserId(userId);
        Set<Long> projectIdsInGroup = projectRepository.findByGroupId(projectGroupId).stream()
                .map(Project::getId)
                .collect(Collectors.toSet());

        return userRoles.stream()
                .filter(r -> r.getProject() != null && projectIdsInGroup.contains(r.getProject().getId()))
                .map(r -> r.getProject().getId())
                .distinct()
                .collect(Collectors.toList());
    }

    // ==================== 项目组成员管理 ====================

    public List<MemberVO> getGroupMembers(Long projectGroupId) {
        List<UserRole> roles = userRoleRepository.findByProjectGroupIdAndProjectIdIsNull(projectGroupId);
        return roles.stream()
                .map(r -> new MemberVO(
                        r.getUser().getId(),
                        r.getUser().getUsername(),
                        r.getUser().getEmail(),
                        r.getRole().name(),
                        "direct"
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public void addGroupMember(Long projectGroupId, Long userId, ProjectRole role, Long operatorId) {
        validateRoleAssignment(operatorId, role);

        ProjectGroup group = projectGroupRepository.findById(projectGroupId)
                .orElseThrow(() -> new EntityNotFoundException("项目组不存在"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));

        Optional<UserRole> existing = userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, projectGroupId);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("该用户已是项目组成员");
        }

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setProjectGroup(group);
        userRole.setRole(role);
        userRoleRepository.save(userRole);
    }

    @Transactional
    public void updateGroupMemberRole(Long projectGroupId, Long userId, ProjectRole role, Long operatorId) {
        validateRoleAssignment(operatorId, role);

        UserRole userRole = userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, projectGroupId)
                .orElseThrow(() -> new EntityNotFoundException("成员不存在"));
        userRole.setRole(role);
        userRoleRepository.save(userRole);
    }

    @Transactional
    public void removeGroupMember(Long projectGroupId, Long userId) {
        UserRole userRole = userRoleRepository
                .findByUserIdAndProjectGroupIdAndProjectIdIsNull(userId, projectGroupId)
                .orElseThrow(() -> new EntityNotFoundException("成员不存在"));
        userRoleRepository.delete(userRole);
    }

    // ==================== 项目成员管理 ====================

    public List<MemberVO> getProjectMembers(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));
        Long groupId = project.getGroup().getId();

        // 直接分配的项目级别成员
        List<UserRole> directRoles = userRoleRepository.findByProjectId(projectId);
        Set<Long> directUserIds = directRoles.stream()
                .map(r -> r.getUser().getId())
                .collect(Collectors.toSet());

        List<MemberVO> members = new ArrayList<>();
        for (UserRole r : directRoles) {
            members.add(new MemberVO(
                    r.getUser().getId(),
                    r.getUser().getUsername(),
                    r.getUser().getEmail(),
                    r.getRole().name(),
                    "direct"
            ));
        }

        // 继承自项目组的成员（排除已有项目级别角色的用户）
        List<UserRole> groupRoles = userRoleRepository.findByProjectGroupIdAndProjectIdIsNull(groupId);
        for (UserRole r : groupRoles) {
            if (!directUserIds.contains(r.getUser().getId())) {
                members.add(new MemberVO(
                        r.getUser().getId(),
                        r.getUser().getUsername(),
                        r.getUser().getEmail(),
                        r.getRole().name(),
                        "inherited"
                ));
            }
        }

        return members;
    }

    @Transactional
    public void addProjectMember(Long projectId, Long userId, ProjectRole role, Long operatorId) {
        validateRoleAssignment(operatorId, role);

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));

        Optional<UserRole> existing = userRoleRepository.findByUserIdAndProjectId(userId, projectId);
        if (existing.isPresent()) {
            throw new IllegalArgumentException("该用户已是项目成员");
        }

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setProject(project);
        userRole.setRole(role);
        userRoleRepository.save(userRole);
    }

    @Transactional
    public void updateProjectMemberRole(Long projectId, Long userId, ProjectRole role, Long operatorId) {
        validateRoleAssignment(operatorId, role);

        UserRole userRole = userRoleRepository.findByUserIdAndProjectId(userId, projectId)
                .orElseThrow(() -> new EntityNotFoundException("成员不存在"));
        userRole.setRole(role);
        userRoleRepository.save(userRole);
    }

    @Transactional
    public void removeProjectMember(Long projectId, Long userId) {
        UserRole userRole = userRoleRepository.findByUserIdAndProjectId(userId, projectId)
                .orElseThrow(() -> new EntityNotFoundException("成员不存在"));
        userRoleRepository.delete(userRole);
    }

    // ==================== 用户角色管理（超级管理员） ====================

    public List<UserRole> getUserRoles(Long userId) {
        return userRoleRepository.findByUserId(userId);
    }

    public List<MemberVO> getUserRolesAsVO(Long userId) {
        return userRoleRepository.findByUserId(userId).stream()
                .map(r -> new MemberVO(
                        r.getUser().getId(),
                        r.getUser().getUsername(),
                        r.getUser().getEmail(),
                        r.getRole().name(),
                        r.getProject() != null ? "project" : "group"
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public void assignRole(Long userId, AddMemberRequest request) {
        // 超级管理员专用，无需 validateRoleAssignment
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));

        ProjectRole role = ProjectRole.valueOf(request.role());

        UserRole userRole = new UserRole();
        userRole.setUser(user);
        userRole.setRole(role);
        userRoleRepository.save(userRole);
    }

    // ==================== 内部方法 ====================

    private void validateRoleAssignment(Long operatorId, ProjectRole targetRole) {
        if (isSuperAdmin(operatorId)) {
            return; // SUPER_ADMIN 可以分配任何角色
        }
        // PROJECT_ADMIN 只能分配 EDITOR 和 VIEWER
        if (targetRole == ProjectRole.PROJECT_ADMIN) {
            throw new AccessDeniedException("项目管理员不能分配管理员角色");
        }
    }
}
