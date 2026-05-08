package com.protoflow.repository;

import com.protoflow.entity.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PageRepository extends JpaRepository<Page, Long> {

    List<Page> findByProjectId(Long projectId);

    List<Page> findByFolderId(Long folderId);
}
