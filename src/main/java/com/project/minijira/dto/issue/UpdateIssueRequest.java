package com.project.minijira.dto.issue;

import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;
import jakarta.validation.constraints.Size;

public record UpdateIssueRequest(
        @Size(max = 200, message = "Title must be at most 200 characters")
        String title,

        @Size(max = 4000, message = "Description must be at most 4000 characters")
        String description,

        IssuePriority priority,

        IssueStatus status
) {}