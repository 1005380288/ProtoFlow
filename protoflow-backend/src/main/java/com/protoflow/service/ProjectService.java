package com.protoflow.service;

import com.protoflow.dto.*;
import com.protoflow.entity.Project;
import com.protoflow.entity.ProjectGroup;
import com.protoflow.repository.PageRepository;
import com.protoflow.repository.ProjectGroupRepository;
import com.protoflow.repository.ProjectRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectGroupRepository projectGroupRepository;
    private final PageRepository pageRepository;

    public List<ProjectVO> listByGroup(Long groupId) {
        return projectRepository.findByGroupId(groupId).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    public ProjectVO getDetail(Long id) {
        return toVO(findById(id));
    }

    @Transactional
    public ProjectVO create(Long groupId, CreateProjectDTO dto) {
        ProjectGroup group = projectGroupRepository.findById(groupId)
                .orElseThrow(() -> new EntityNotFoundException("项目组不存在"));

        Project project = new Project();
        project.setName(dto.getName());
        project.setGroup(group);
        return toVO(projectRepository.save(project));
    }

    @Transactional
    public ProjectVO update(Long id, UpdateProjectDTO dto) {
        Project project = findById(id);
        project.setName(dto.getName());
        return toVO(projectRepository.save(project));
    }

    @Transactional
    public void delete(Long id) {
        Project project = findById(id);
        projectRepository.delete(project);
    }

    private Project findById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("项目不存在"));
    }

    private ProjectVO toVO(Project project) {
        ProjectVO vo = new ProjectVO();
        vo.setId(project.getId());
        vo.setName(project.getName());
        vo.setGroupId(project.getGroup().getId());
        vo.setCreatedAt(project.getCreatedAt());
        vo.setUpdatedAt(project.getUpdatedAt());
        vo.setPageCount(pageRepository.findByProjectId(project.getId()).size());
        return vo;
    }
}
