package com.project.minijira.dto.auth;

public record AuthResponse(
        String token,
        UserResponse user
) {}