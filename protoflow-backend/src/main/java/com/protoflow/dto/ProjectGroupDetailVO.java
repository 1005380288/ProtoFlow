package com.protoflow.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ProjectGroupDetailVO {

    private Long id;
    private String name;
    private String description;
    private int projectCount;
    private int pageCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
