package com.project.minijira.dto.dashboard;

import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;

import java.util.Map;

public record DashboardSummaryResponse(
        long totalIssues,
        Map<IssueStatus, Long> byStatus,
        Map<IssuePriority, Long> byPriority
) {}