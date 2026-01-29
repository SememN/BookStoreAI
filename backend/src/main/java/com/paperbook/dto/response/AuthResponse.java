package com.paperbook.dto.response;

import com.paperbook.entity.enums.UserRole;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AuthResponse {
    private String token;
    private String login;
    private UserRole role;
}
