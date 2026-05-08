package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record AddMemberRequest(
        @NotNull(message = "用户ID不能为空") Long userId,
        @NotBlank(message = "角色不能为空") String role
) {}
