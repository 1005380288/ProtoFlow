package com.protoflow.controller;

import com.protoflow.dto.*;
import com.protoflow.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping("/api/project-groups/{groupId}/projects")
    public ResponseEntity<List<ProjectVO>> listByGroup(@PathVariable Long groupId) {
        return ResponseEntity.ok(projectService.listByGroup(groupId));
    }

    @GetMapping("/api/projects/{id}")
    public ResponseEntity<ProjectVO> getDetail(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getDetail(id));
    }

    @PostMapping("/api/project-groups/{groupId}/projects")
    public ResponseEntity<ProjectVO> create(
            @PathVariable Long groupId,
            @Valid @RequestBody CreateProjectDTO dto) {
        return ResponseEntity.ok(projectService.create(groupId, dto));
    }

    @PutMapping("/api/projects/{id}")
    public ResponseEntity<ProjectVO> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProjectDTO dto) {
        return ResponseEntity.ok(projectService.update(id, dto));
    }

    @DeleteMapping("/api/projects/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        projectService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
