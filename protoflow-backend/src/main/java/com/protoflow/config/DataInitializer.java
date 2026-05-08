package com.protoflow.config;

import com.protoflow.entity.GlobalRole;
import com.protoflow.entity.User;
import com.protoflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@protoflow.com")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@protoflow.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setGlobalRole(GlobalRole.SUPER_ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
            log.info("初始超级管理员已创建: admin@protoflow.com / admin123");
        }
    }
}
