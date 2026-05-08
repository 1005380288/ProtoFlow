package com.protoflow.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentVO {

    private Long id;
    private Long pageId;
    private String authorName;
    private String content;
    private Double positionX;
    private Double positionY;
    private Boolean resolved;
    private int replyCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
