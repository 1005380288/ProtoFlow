package com.protoflow.dto;

import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Data
public class FolderTreeVO {

    private Long id;
    private String name;
    private Long parentId;
    private Integer orderIndex;
    private List<FolderTreeVO> children = new ArrayList<>();
    private List<PageVO> pages = new ArrayList<>();
}
