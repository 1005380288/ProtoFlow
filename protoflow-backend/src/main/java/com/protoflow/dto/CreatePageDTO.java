package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreatePageDTO {

    @NotBlank(message = "页面名称不能为空")
    private String name;

    private Long folderId;
}
