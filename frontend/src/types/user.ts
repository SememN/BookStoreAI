export type UserRole = 'MANAGER' | 'ADMIN';

export interface User {
    id: number;
    login: string;
    role: UserRole;
}

export interface AuthResponse {
    token: string;
    login: string;
    role: UserRole;
}

export interface LoginRequest {
    login: string;
    password: string;
}

export interface CreateUserRequest {
    login: string;
    password: string;
    role: UserRole;
}
