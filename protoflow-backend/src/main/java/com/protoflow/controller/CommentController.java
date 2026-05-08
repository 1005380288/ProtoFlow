package com.protoflow.controller;

import com.protoflow.dto.CommentVO;
import com.protoflow.dto.CreateCommentDTO;
import com.protoflow.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @GetMapping("/api/pages/{pageId}/comments")
    public ResponseEntity<List<CommentVO>> listByPage(@PathVariable Long pageId) {
        return ResponseEntity.ok(commentService.listByPage(pageId));
    }

    @PostMapping("/api/pages/{pageId}/comments")
    public ResponseEntity<CommentVO> create(
            @PathVariable Long pageId,
            @Valid @RequestBody CreateCommentDTO dto) {
        return ResponseEntity.ok(commentService.create(pageId, dto));
    }

    @PatchMapping("/api/comments/{id}/resolve")
    public ResponseEntity<CommentVO> resolve(@PathVariable Long id) {
        return ResponseEntity.ok(commentService.resolve(id));
    }

    @PatchMapping("/api/comments/{id}/unresolve")
    public ResponseEntity<CommentVO> unresolve(@PathVariable Long id) {
        return ResponseEntity.ok(commentService.unresolve(id));
    }

    @DeleteMapping("/api/comments/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        commentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/api/comments/{id}/position")
    public ResponseEntity<CommentVO> updatePosition(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Double> body) {
        Double positionX = body.get("positionX");
        Double positionY = body.get("positionY");
        return ResponseEntity.ok(commentService.updatePosition(id, positionX, positionY));
    }
}
