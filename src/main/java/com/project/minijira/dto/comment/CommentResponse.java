package com.project.minijira.dto.comment;

import com.project.minijira.entity.Comment;

import java.time.Instant;

public record CommentResponse(
        Long id,
        String body,
        Long issueId,
        Long authorId,
        String authorName,
        Instant createdAt,
        Instant updatedAt
) {
    public static CommentResponse from(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getBody(),
                comment.getIssue().getId(),
                comment.getAuthor().getId(),
                comment.getAuthor().getName(),
                comment.getCreatedAt(),
                comment.getUpdatedAt()
        );
    }
}