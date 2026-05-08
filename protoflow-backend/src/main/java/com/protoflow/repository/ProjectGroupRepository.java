package com.protoflow.repository;

import com.protoflow.entity.ProjectGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectGroupRepository extends JpaRepository<ProjectGroup, Long> {

    List<ProjectGroup> findByNameContainingIgnoreCase(String keyword);
}
