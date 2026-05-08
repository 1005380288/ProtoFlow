package com.protoflow.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateCommentDTO {

    @NotBlank(message = "作者名称不能为空")
    private String authorName;

    @NotBlank(message = "评论内容不能为空")
    private String content;

    @NotNull(message = "positionX不能为空")
    @DecimalMin(value = "0.0", message = "坐标值必须在 0.0 到 1.0 之间")
    @DecimalMax(value = "1.0", message = "坐标值必须在 0.0 到 1.0 之间")
    private Double positionX;

    @NotNull(message = "positionY不能为空")
    @DecimalMin(value = "0.0", message = "坐标值必须在 0.0 到 1.0 之间")
    @DecimalMax(value = "1.0", message = "坐标值必须在 0.0 到 1.0 之间")
    private Double positionY;
}
