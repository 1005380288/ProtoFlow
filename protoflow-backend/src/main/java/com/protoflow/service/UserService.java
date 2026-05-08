package com.protoflow.service;

import com.protoflow.dto.UpdateUserRequest;
import com.protoflow.dto.UserVO;
import com.protoflow.entity.GlobalRole;
import com.protoflow.entity.User;
import com.protoflow.exception.EmailAlreadyExistsException;
import com.protoflow.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public Page<UserVO> listUsers(String keyword, Pageable pageable) {
        if (keyword != null && !keyword.isBlank()) {
            return userRepository
                    .findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(keyword, keyword, pageable)
                    .map(this::toUserVO);
        }
        return userRepository.findAll(pageable).map(this::toUserVO);
    }

    @Transactional
    public UserVO createUser(String username, String email, String password) {
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("该邮箱已被注册");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setGlobalRole(GlobalRole.USER);
        user.setEnabled(true);
        return toUserVO(userRepository.save(user));
    }

    @Transactional
    public UserVO updateUser(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));

        if (request.username() != null && !request.username().isBlank()) {
            user.setUsername(request.username());
        }
        if (request.avatarUrl() != null) {
            user.setAvatarUrl(request.avatarUrl());
        }
        return toUserVO(userRepository.save(user));
    }

    @Transactional
    public void updateUserStatus(Long userId, boolean enabled, Long operatorId) {
        if (userId.equals(operatorId)) {
            throw new IllegalArgumentException("不允许禁用自身账号");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        user.setEnabled(enabled);
        userRepository.save(user);
    }

    @Transactional
    public void resetUserPassword(Long userId, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public Optional<UserVO> searchByEmail(String email) {
        return userRepository.findByEmail(email).map(this::toUserVO);
    }

    public java.util.List<UserVO> searchUsers(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return userRepository.findAll(org.springframework.data.domain.PageRequest.of(0, 50))
                    .getContent().stream()
                    .map(this::toUserVO)
                    .collect(java.util.stream.Collectors.toList());
        }
        return userRepository
                .findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(keyword, keyword, org.springframework.data.domain.PageRequest.of(0, 20))
                .getContent().stream()
                .map(this::toUserVO)
                .collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public void deleteUser(Long userId, Long operatorId) {
        if (userId.equals(operatorId)) {
            throw new IllegalArgumentException("不允许删除自身账号");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        userRepository.delete(user);
    }

    private UserVO toUserVO(User user) {
        return new UserVO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getGlobalRole().name(),
                user.getEnabled(),
                user.getCreatedAt()
        );
    }
}
