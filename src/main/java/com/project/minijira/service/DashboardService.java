package com.project.minijira.service;

import com.project.minijira.dto.dashboard.DashboardSummaryResponse;
import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;
import com.project.minijira.repository.IssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final IssueRepository issueRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        long totalIssues = issueRepository.count();

        Map<IssueStatus, Long> byStatus = new EnumMap<>(IssueStatus.class);
        for (IssueStatus s : IssueStatus.values()) {
            byStatus.put(s, 0L);
        }
        for (var row : issueRepository.countIssuesByStatus()) {
            byStatus.put(row.getStatus(), row.getCount());
        }

        Map<IssuePriority, Long> byPriority = new EnumMap<>(IssuePriority.class);
        for (IssuePriority p : IssuePriority.values()) {
            byPriority.put(p, 0L);
        }
        for (var row : issueRepository.countIssuesByPriority()) {
            byPriority.put(row.getPriority(), row.getCount());
        }

        return new DashboardSummaryResponse(totalIssues, byStatus, byPriority);
    }
}