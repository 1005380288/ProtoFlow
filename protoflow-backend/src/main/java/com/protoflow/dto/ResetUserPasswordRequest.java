package com.protoflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetUserPasswordRequest(
        @NotBlank(message = "新密码不能为空") @Size(min = 8, message = "密码长度不能少于8位") String newPassword
) {}
