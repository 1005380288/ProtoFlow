package com.protoflow.dto;

import lombok.Data;

@Data
public class PageVO {

    private Long id;
    private String name;
    private Long folderId;
    private Integer orderIndex;
}
