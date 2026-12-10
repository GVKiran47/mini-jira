package com.project.minijira.dto.project;

import com.project.minijira.entity.Project;

import java.time.Instant;

public record ProjectResponse(
        Long id,
        String projectKey,
        String name,
        String description,
        Long createdById,
        String createdByName,
        Instant createdAt
) {
    public static ProjectResponse from(Project project) {
        return new ProjectResponse(
                project.getId(),
                project.getProjectKey(),
                project.getName(),
                project.getDescription(),
                project.getCreatedBy().getId(),
                project.getCreatedBy().getName(),
                project.getCreatedAt()
        );
    }
}