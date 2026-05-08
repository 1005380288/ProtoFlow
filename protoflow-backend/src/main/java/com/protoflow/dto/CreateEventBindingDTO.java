package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateEventBindingDTO {

    @NotBlank(message = "元素选择器不能为空")
    private String elementSelector;

    @NotBlank(message = "事件类型不能为空")
    private String eventType;

    @NotNull(message = "目标页面ID不能为空")
    private Long targetPageId;
}
