package com.paperbook.controller;

import com.paperbook.dto.request.LoginRequest;
import com.paperbook.dto.response.AuthResponse;
import com.paperbook.entity.AppUser;
import com.paperbook.repository.UserRepository;
import com.paperbook.security.JwtTokenProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final UserRepository userRepository;

    /**
     * POST /api/auth/login - Authenticate user
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getLogin(),
                        request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = tokenProvider.generateToken(authentication);

        AppUser user = userRepository.findByLogin(request.getLogin())
                .orElseThrow();

        return ResponseEntity.ok(AuthResponse.builder()
                .token(token)
                .login(user.getLogin())
                .role(user.getRole())
                .build());
    }

    /**
     * GET /api/auth/me - Get current user info
     */
    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        AppUser user = userRepository.findByLogin(username)
                .orElseThrow();

        return ResponseEntity.ok(AuthResponse.builder()
                .login(user.getLogin())
                .role(user.getRole())
                .build());
    }
}
