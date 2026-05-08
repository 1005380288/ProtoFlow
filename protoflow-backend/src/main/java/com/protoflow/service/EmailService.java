package com.protoflow.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendResetCode(String toEmail, String code) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("ProtoFlow 密码重置验证码");
        message.setText("您的密码重置验证码为：" + code + "\n\n该验证码将在15分钟后过期，请尽快使用。\n\n如果您没有请求重置密码，请忽略此邮件。");
        mailSender.send(message);
    }
}
