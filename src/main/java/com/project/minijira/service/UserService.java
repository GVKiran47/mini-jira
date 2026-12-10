package com.project.minijira.service;

import com.project.minijira.dto.auth.UserResponse;
import com.project.minijira.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll(Sort.by("name").ascending())
                .stream()
                .map(UserResponse::from)
                .toList();
    }
}