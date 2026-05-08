package com.protoflow.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PageDetailVO {

    private Long id;
    private String name;
    private Long projectId;
    private Long folderId;
    private String htmlContent;
    private Integer orderIndex;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
