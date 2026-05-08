package com.protoflow.repository;

import com.protoflow.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, Long> {

    Optional<UserRole> findByUserIdAndProjectGroupIdAndProjectIdIsNull(Long userId, Long projectGroupId);

    Optional<UserRole> findByUserIdAndProjectId(Long userId, Long projectId);

    List<UserRole> findByProjectGroupId(Long projectGroupId);

    List<UserRole> findByProjectGroupIdAndProjectIdIsNull(Long projectGroupId);

    List<UserRole> findByProjectId(Long projectId);

    List<UserRole> findByUserId(Long userId);
}
