package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateCommentReplyDTO {

    @NotBlank(message = "作者名称不能为空")
    private String authorName;

    @NotBlank(message = "回复内容不能为空")
    private String content;
}
