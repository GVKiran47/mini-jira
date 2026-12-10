package com.project.minijira.service;

import com.project.minijira.dto.project.CreateProjectRequest;
import com.project.minijira.dto.project.ProjectResponse;
import com.project.minijira.entity.Project;
import com.project.minijira.entity.User;
import com.project.minijira.exception.ResourceNotFoundException;
import com.project.minijira.repository.ProjectRepository;
import com.project.minijira.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Transactional
    public ProjectResponse createProject(CreateProjectRequest request, String creatorEmail) {
        User creator = userRepository.findByEmail(creatorEmail.trim().toLowerCase())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Make sure Project.java has matching constructor: (projectKey, name, description, createdBy)
        Project project = new Project(
                request.projectKey().trim().toUpperCase(),
                request.name().trim(),
                request.description(),
                creator
        );

        return ProjectResponse.from(projectRepository.save(project));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAll(Sort.by("createdAt").descending())
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        return ProjectResponse.from(project);
    }

    @Transactional
    public void deleteProject(Long id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project not found: " + id);
        }
        projectRepository.deleteById(id);
    }
}