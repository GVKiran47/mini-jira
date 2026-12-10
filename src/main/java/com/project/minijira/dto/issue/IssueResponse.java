package com.project.minijira.dto.issue;

import com.project.minijira.entity.Issue;
import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;

import java.time.Instant;

public record IssueResponse(
        Long id,
        String title,
        String description,
        IssuePriority priority,
        IssueStatus status,
        Long projectId,
        String projectKey,
        String projectName,
        Long reporterId,
        String reporterName,
        Long assigneeId,
        String assigneeName,
        Instant createdAt,
        Instant updatedAt
) {
    public static IssueResponse from(Issue issue) {
        return new IssueResponse(
                issue.getId(),
                issue.getTitle(),
                issue.getDescription(),
                issue.getPriority(),
                issue.getStatus(),
                issue.getProject().getId(),
                issue.getProject().getProjectKey(),
                issue.getProject().getName(),
                issue.getReporter().getId(),
                issue.getReporter().getName(),
                issue.getAssignee() != null ? issue.getAssignee().getId() : null,
                issue.getAssignee() != null ? issue.getAssignee().getName() : null,
                issue.getCreatedAt(),
                issue.getUpdatedAt()
        );
    }
}