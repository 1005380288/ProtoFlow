package com.protoflow.dto;

import lombok.Data;

@Data
public class EventBindingVO {

    private Long id;
    private Long pageId;
    private String elementSelector;
    private String eventType;
    private Long targetPageId;
    private String targetPageName;
}
