package com.project.minijira.repository;

import com.project.minijira.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByIssueIdOrderByCreatedAtAsc(Long issueId);
    Page<Comment> findByIssueIdOrderByCreatedAtAsc(Long issueId, Pageable pageable);
}