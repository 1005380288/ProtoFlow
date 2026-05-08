package com.protoflow.repository;

import com.protoflow.entity.Folder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FolderRepository extends JpaRepository<Folder, Long> {

    List<Folder> findByProjectId(Long projectId);

    List<Folder> findByParentId(Long parentId);
}
