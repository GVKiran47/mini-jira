package com.project.minijira.repository;

import com.project.minijira.entity.Issue;
import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long>, JpaSpecificationExecutor<Issue> {

    Page<Issue> findByProjectId(Long projectId, Pageable pageable);

    // Phase 5 Dashboard aggregations
    interface StatusCount {
        IssueStatus getStatus();
        long getCount();
    }

    interface PriorityCount {
        IssuePriority getPriority();
        long getCount();
    }

    @Query("SELECT i.status AS status, COUNT(i) AS count FROM Issue i GROUP BY i.status")
    List<StatusCount> countIssuesByStatus();

    @Query("SELECT i.priority AS priority, COUNT(i) AS count FROM Issue i GROUP BY i.priority")
    List<PriorityCount> countIssuesByPriority();
}