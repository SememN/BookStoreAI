package com.paperbook;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String adminHash = encoder.encode("admin123");
        String managerHash = encoder.encode("manager123");

        System.out.println("Admin password hash: " + adminHash);
        System.out.println("Manager password hash: " + managerHash);
    }
}
