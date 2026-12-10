package com.project.minijira.service;

import com.project.minijira.dto.common.PageResponse;
import com.project.minijira.dto.issue.CreateIssueRequest;
import com.project.minijira.dto.issue.IssueResponse;
import com.project.minijira.dto.issue.UpdateIssueRequest;
import com.project.minijira.entity.Issue;
import com.project.minijira.entity.Project;
import com.project.minijira.entity.User;
import com.project.minijira.entity.type.IssuePriority;
import com.project.minijira.entity.type.IssueStatus;
import com.project.minijira.entity.type.Role;
import com.project.minijira.exception.BadRequestException;
import com.project.minijira.exception.ResourceNotFoundException;
import com.project.minijira.repository.IssueRepository;
import com.project.minijira.repository.ProjectRepository;
import com.project.minijira.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional
    public IssueResponse createIssue(CreateIssueRequest request, String reporterEmail) {
        User reporter = userRepository.findByEmail(reporterEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Project project = projectRepository.findById(request.projectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + request.projectId()));

        Issue issue = new Issue(
                request.title().trim(),
                request.description(),
                request.priority(),
                project,
                reporter
        );

        if (request.assigneeId() != null) {
            if (reporter.getRole() != Role.ADMIN) {
                throw new AccessDeniedException("Only admins can assign issues");
            }
            User assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found: " + request.assigneeId()));
            issue.setAssignee(assignee);
        }

        return IssueResponse.from(issueRepository.save(issue));
    }

    @Transactional(readOnly = true)
    public PageResponse<IssueResponse> searchIssues(
            Long projectId,
            IssueStatus status,
            IssuePriority priority,
            Long assigneeId,
            String search,
            Pageable pageable
    ) {
        var spec = IssueSpecification.withFilters(projectId, status, priority, assigneeId, search);
        Page<IssueResponse> page = issueRepository.findAll(spec, pageable).map(IssueResponse::from);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public IssueResponse getIssueById(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found: " + id));
        return IssueResponse.from(issue);
    }

    @Transactional
    public IssueResponse updateIssue(Long id, UpdateIssueRequest request, String userEmail) {
        User currentUser = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found: " + id));

        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isAssignee = issue.getAssignee() != null
                && issue.getAssignee().getId().equals(currentUser.getId());

        if (!isAdmin && !isAssignee) {
            throw new AccessDeniedException("Only admins or the assigned user can update this issue");
        }

        if (request.title() != null) {
            if (request.title().isBlank()) {
                throw new BadRequestException("Title cannot be blank");
            }
            issue.setTitle(request.title().trim());
        }
        if (request.description() != null) {
            issue.setDescription(request.description());
        }
        if (request.priority() != null) {
            issue.setPriority(request.priority());
        }
        if (request.status() != null) {
            issue.setStatus(request.status());
        }

        return IssueResponse.from(issueRepository.save(issue));
    }

    @Transactional
    public IssueResponse assignIssue(Long id, Long assigneeId) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found: " + id));

        if (assigneeId == null) {
            issue.setAssignee(null);
        } else {
            User assignee = userRepository.findById(assigneeId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found: " + assigneeId));
            issue.setAssignee(assignee);
        }

        return IssueResponse.from(issueRepository.save(issue));
    }

    @Transactional
    public void deleteIssue(Long id) {
        if (!issueRepository.existsById(id)) {
            throw new ResourceNotFoundException("Issue not found: " + id);
        }
        issueRepository.deleteById(id);
    }
}