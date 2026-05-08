package com.protoflow.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ProjectVO {

    private Long id;
    private String name;
    private Long groupId;
    private int pageCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
