package com.paperbook.dto.response;

import com.paperbook.entity.AppUser;
import com.paperbook.entity.enums.UserRole;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class UserResponse {
    private Long id;
    private String login;
    private UserRole role;

    public static UserResponse fromEntity(AppUser user) {
        return UserResponse.builder()
                .id(user.getId())
                .login(user.getLogin())
                .role(user.getRole())
                .build();
    }
}
