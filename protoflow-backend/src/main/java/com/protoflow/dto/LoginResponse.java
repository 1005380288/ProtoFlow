package com.protoflow.dto;

public record LoginResponse(
        String token,
        UserVO user
) {}
