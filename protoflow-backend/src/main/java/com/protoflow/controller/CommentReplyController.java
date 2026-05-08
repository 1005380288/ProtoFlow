package com.protoflow.controller;

import com.protoflow.dto.CommentReplyVO;
import com.protoflow.dto.CreateCommentReplyDTO;
import com.protoflow.service.CommentReplyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin
@RequiredArgsConstructor
public class CommentReplyController {

    private final CommentReplyService commentReplyService;

    @GetMapping("/api/comments/{commentId}/replies")
    public ResponseEntity<List<CommentReplyVO>> listByComment(@PathVariable Long commentId) {
        return ResponseEntity.ok(commentReplyService.listByComment(commentId));
    }

    @PostMapping("/api/comments/{commentId}/replies")
    public ResponseEntity<CommentReplyVO> create(
            @PathVariable Long commentId,
            @Valid @RequestBody CreateCommentReplyDTO dto) {
        return ResponseEntity.ok(commentReplyService.create(commentId, dto));
    }
}
