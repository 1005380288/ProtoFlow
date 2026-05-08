package com.protoflow.service;

import com.protoflow.config.JwtUtil;
import com.protoflow.dto.LoginResponse;
import com.protoflow.dto.UserVO;
import com.protoflow.entity.GlobalRole;
import com.protoflow.entity.PasswordResetToken;
import com.protoflow.entity.User;
import com.protoflow.exception.*;
import com.protoflow.repository.PasswordResetTokenRepository;
import com.protoflow.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    @Transactional
    public void register(String username, String email, String password) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("用户名不能为空");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("邮箱不能为空");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("密码长度不能少于8位");
        }
        if (userRepository.existsByEmail(email)) {
            throw new EmailAlreadyExistsException("该邮箱已被注册");
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setGlobalRole(GlobalRole.USER);
        user.setEnabled(true);
        userRepository.save(user);
    }

    public LoginResponse login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidCredentialsException("邮箱或密码错误"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new InvalidCredentialsException("邮箱或密码错误");
        }

        if (!user.getEnabled()) {
            throw new AccountDisabledException("账号已被禁用，请联系管理员");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new LoginResponse(token, toUserVO(user));
    }

    @Transactional
    public void sendResetCode(String email) {
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            // 未注册邮箱静默返回，不泄露信息
            return;
        }

        String code = String.format("%06d", new Random().nextInt(1000000));

        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setVerificationCode(code);
        token.setExpiresAt(LocalDateTime.now().plusMinutes(15));
        token.setUsed(false);
        passwordResetTokenRepository.save(token);

        emailService.sendResetCode(email, code);
    }

    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidResetCodeException("验证码无效或已过期"));

        PasswordResetToken token = passwordResetTokenRepository
                .findByUserIdAndVerificationCodeAndUsedFalse(user.getId(), code)
                .orElseThrow(() -> new InvalidResetCodeException("验证码无效或已过期"));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new InvalidResetCodeException("验证码无效或已过期");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsed(true);
        passwordResetTokenRepository.save(token);
    }

    public UserVO getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("用户不存在"));
        return toUserVO(user);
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
