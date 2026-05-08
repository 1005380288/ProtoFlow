package com.protoflow.controller;

import com.protoflow.dto.*;
import com.protoflow.service.ProjectGroupService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/project-groups")
@CrossOrigin
@RequiredArgsConstructor
public class ProjectGroupController {

    private final ProjectGroupService projectGroupService;

    @GetMapping
    public ResponseEntity<List<ProjectGroupVO>> list(
            @RequestParam(required = false) String keyword) {
        List<ProjectGroupVO> result = (keyword != null && !keyword.isBlank())
                ? projectGroupService.search(keyword)
                : projectGroupService.listAll();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectGroupDetailVO> getDetail(@PathVariable Long id) {
        return ResponseEntity.ok(projectGroupService.getDetail(id));
    }

    @PostMapping
    public ResponseEntity<ProjectGroupVO> create(@Valid @RequestBody CreateGroupDTO dto) {
        return ResponseEntity.ok(projectGroupService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectGroupVO> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateGroupDTO dto) {
        return ResponseEntity.ok(projectGroupService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        projectGroupService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
