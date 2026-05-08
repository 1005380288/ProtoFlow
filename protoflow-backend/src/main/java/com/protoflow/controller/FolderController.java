package com.protoflow.controller;

import com.protoflow.dto.CreateFolderDTO;
import com.protoflow.dto.FolderTreeVO;
import com.protoflow.dto.RenameFolderDTO;
import com.protoflow.service.FolderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class FolderController {

    private final FolderService folderService;

    @GetMapping("/api/projects/{projectId}/folders")
    public ResponseEntity<List<FolderTreeVO>> getTree(@PathVariable Long projectId) {
        return ResponseEntity.ok(folderService.getTree(projectId));
    }

    @PostMapping("/api/projects/{projectId}/folders")
    public ResponseEntity<FolderTreeVO> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateFolderDTO dto) {
        return ResponseEntity.ok(folderService.create(projectId, dto));
    }

    @PutMapping("/api/folders/{id}")
    public ResponseEntity<FolderTreeVO> rename(
            @PathVariable Long id,
            @Valid @RequestBody RenameFolderDTO dto) {
        return ResponseEntity.ok(folderService.rename(id, dto.getName()));
    }

    @DeleteMapping("/api/folders/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        folderService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
