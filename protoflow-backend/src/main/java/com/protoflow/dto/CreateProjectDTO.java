package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateProjectDTO {

    @NotBlank(message = "项目名称不能为空")
    private String name;
}
