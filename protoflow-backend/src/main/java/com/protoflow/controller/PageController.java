package com.protoflow.controller;

import com.protoflow.dto.*;
import com.protoflow.service.PageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class PageController {

    private final PageService pageService;

    @GetMapping("/api/projects/{projectId}/pages")
    public ResponseEntity<List<PageVO>> listByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(pageService.listByProject(projectId));
    }

    @GetMapping("/api/pages/{id}")
    public ResponseEntity<PageDetailVO> getDetail(@PathVariable Long id) {
        return ResponseEntity.ok(pageService.getDetail(id));
    }

    @PostMapping("/api/projects/{projectId}/pages")
    public ResponseEntity<PageDetailVO> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreatePageDTO dto) {
        return ResponseEntity.ok(pageService.create(projectId, dto));
    }

    @PostMapping("/api/projects/{projectId}/pages/import")
    public ResponseEntity<PageDetailVO> importHtml(
            @PathVariable Long projectId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(required = false) Long folderId) throws IOException {
        return ResponseEntity.ok(pageService.importHtml(projectId, file, folderId));
    }

    @PutMapping("/api/pages/{id}")
    public ResponseEntity<PageDetailVO> update(
            @PathVariable Long id,
            @RequestBody UpdatePageDTO dto) {
        return ResponseEntity.ok(pageService.update(id, dto.getName(), dto.getHtmlContent()));
    }

    @PostMapping("/api/pages/{id}/copy")
    public ResponseEntity<PageDetailVO> copy(@PathVariable Long id) {
        return ResponseEntity.ok(pageService.copy(id));
    }

    @DeleteMapping("/api/pages/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        pageService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
