package com.protoflow.controller;

import com.protoflow.dto.PageDetailVO;
import com.protoflow.dto.ProjectVO;
import com.protoflow.service.PageService;
import com.protoflow.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/share")
@RequiredArgsConstructor
public class ShareController {

    private final ProjectService projectService;
    private final PageService pageService;

    @GetMapping("/projects/{id}")
    public ResponseEntity<ProjectVO> getSharedProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getDetail(id));
    }

    @GetMapping("/pages/{id}")
    public ResponseEntity<PageDetailVO> getSharedPage(@PathVariable Long id) {
        return ResponseEntity.ok(pageService.getDetail(id));
    }
}
