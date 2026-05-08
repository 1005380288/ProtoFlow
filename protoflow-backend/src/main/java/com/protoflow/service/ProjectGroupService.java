package com.protoflow.service;

import com.protoflow.dto.*;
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
public class ProjectGroupService {

    private final ProjectGroupRepository projectGroupRepository;
    private final ProjectRepository projectRepository;
    private final PageRepository pageRepository;

    public List<ProjectGroupVO> listAll() {
        return projectGroupRepository.findAll().stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    public List<ProjectGroupVO> search(String keyword) {
        return projectGroupRepository.findByNameContainingIgnoreCase(keyword).stream()
                .map(this::toVO)
                .collect(Collectors.toList());
    }

    public ProjectGroupDetailVO getDetail(Long id) {
        ProjectGroup group = findById(id);
        ProjectGroupDetailVO vo = new ProjectGroupDetailVO();
        vo.setId(group.getId());
        vo.setName(group.getName());
        vo.setDescription(group.getDescription());
        vo.setCreatedAt(group.getCreatedAt());
        vo.setUpdatedAt(group.getUpdatedAt());

        int projectCount = projectRepository.findByGroupId(id).size();
        vo.setProjectCount(projectCount);

        int pageCount = projectRepository.findByGroupId(id).stream()
                .mapToInt(p -> pageRepository.findByProjectId(p.getId()).size())
                .sum();
        vo.setPageCount(pageCount);

        return vo;
    }

    @Transactional
    public ProjectGroupVO create(CreateGroupDTO dto) {
        ProjectGroup group = new ProjectGroup();
        group.setName(dto.getName());
        group.setDescription(dto.getDescription());
        return toVO(projectGroupRepository.save(group));
    }

    @Transactional
    public ProjectGroupVO update(Long id, UpdateGroupDTO dto) {
        ProjectGroup group = findById(id);
        group.setName(dto.getName());
        group.setDescription(dto.getDescription());
        return toVO(projectGroupRepository.save(group));
    }

    @Transactional
    public void delete(Long id) {
        ProjectGroup group = findById(id);
        projectGroupRepository.delete(group);
    }

    private ProjectGroup findById(Long id) {
        return projectGroupRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("项目组不存在"));
    }

    private ProjectGroupVO toVO(ProjectGroup group) {
        ProjectGroupVO vo = new ProjectGroupVO();
        vo.setId(group.getId());
        vo.setName(group.getName());
        vo.setDescription(group.getDescription());
        vo.setCreatedAt(group.getCreatedAt());
        vo.setUpdatedAt(group.getUpdatedAt());
        vo.setProjectCount(projectRepository.findByGroupId(group.getId()).size());
        return vo;
    }
}
