package com.protoflow.dto;

import java.time.LocalDateTime;

public record UserVO(
        Long id,
        String username,
        String email,
        String avatarUrl,
        String globalRole,
        Boolean enabled,
        LocalDateTime createdAt
) {}
