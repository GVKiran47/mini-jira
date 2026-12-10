package com.project.minijira.service;

import com.project.minijira.dto.comment.CommentResponse;
import com.project.minijira.dto.comment.CreateCommentRequest;
import com.project.minijira.entity.Comment;
import com.project.minijira.entity.Issue;
import com.project.minijira.entity.User;
import com.project.minijira.exception.ResourceNotFoundException;
import com.project.minijira.repository.CommentRepository;
import com.project.minijira.repository.IssueRepository;
import com.project.minijira.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final IssueRepository issueRepository;
    private final UserRepository userRepository;

    @Transactional
    public CommentResponse addComment(Long issueId, CreateCommentRequest request, String authorEmail) {
        Issue issue = issueRepository.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found: " + issueId));

        User author = userRepository.findByEmail(authorEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Comment comment = new Comment(request.body().trim(), issue, author);
        return CommentResponse.from(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsForIssue(Long issueId) {
        if (!issueRepository.existsById(issueId)) {
            throw new ResourceNotFoundException("Issue not found: " + issueId);
        }
        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId)
                .stream()
                .map(CommentResponse::from)
                .toList();
    }
}