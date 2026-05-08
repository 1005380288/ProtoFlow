package com.protoflow.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentReplyVO {

    private Long id;
    private Long commentId;
    private String authorName;
    private String content;
    private LocalDateTime createdAt;
}
