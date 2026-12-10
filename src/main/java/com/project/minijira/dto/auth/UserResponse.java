package com.project.minijira.dto.auth;

import com.project.minijira.entity.User;
import com.project.minijira.entity.type.Role;

public record UserResponse(
        Long id,
        String name,
        String email,
        Role role
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
    }
}