package com.protoflow.dto;

public record MemberVO(
        Long userId,
        String username,
        String email,
        String role,
        String source
) {}
