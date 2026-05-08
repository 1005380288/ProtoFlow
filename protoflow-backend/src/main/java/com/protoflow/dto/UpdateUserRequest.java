package com.protoflow.dto;

public record UpdateUserRequest(
        String username,
        String avatarUrl
) {}
