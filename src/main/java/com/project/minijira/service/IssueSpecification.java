package com.project.minijira.service;

import com.project.minijira.entity.Issue;
import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class IssueSpecification {

    private IssueSpecification() {
    }

    public static Specification<Issue> withFilters(
            Long projectId,
            IssueStatus status,
            IssuePriority priority,
            Long assigneeId,
            String search
    ) {
        return (root, query, cb) -> {
            // Avoid N+1 queries on data fetches without breaking Pageable's COUNT query
            if (query != null && Long.class != query.getResultType() && long.class != query.getResultType()) {
                root.fetch("project", JoinType.LEFT);
                root.fetch("reporter", JoinType.LEFT);
                root.fetch("assignee", JoinType.LEFT);
            }

            List<Predicate> predicates = new ArrayList<>();

            if (projectId != null) {
                predicates.add(cb.equal(root.get("project").get("id"), projectId));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (priority != null) {
                predicates.add(cb.equal(root.get("priority"), priority));
            }
            if (assigneeId != null) {
                predicates.add(cb.equal(root.get("assignee").get("id"), assigneeId));
            }
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                ));
            }

            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}