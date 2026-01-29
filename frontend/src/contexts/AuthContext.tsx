'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { AuthResponse, UserRole } from '@/types/user';
import { authApi } from '@/services/authApi';

const TOKEN_KEY = 'paperbook_token';

interface AuthContextType {
    isAuthenticated: boolean;
    user: { login: string; role: UserRole } | null;
    token: string | null;
    login: (token: string, login: string, role: UserRole) => void;
    logout: () => void;
    isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [token, setToken] = useState<string | null>(null);
    const [user, setUser] = useState<{ login: string; role: UserRole } | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check for existing token on mount
    useEffect(() => {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        if (storedToken) {
            // Validate token
            authApi.me(storedToken)
                .then(response => {
                    setToken(storedToken);
                    setUser({ login: response.login, role: response.role });
                })
                .catch(() => {
                    localStorage.removeItem(TOKEN_KEY);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        } else {
            setIsLoading(false);
        }
    }, []);

    const login = useCallback((newToken: string, login: string, role: UserRole) => {
        localStorage.setItem(TOKEN_KEY, newToken);
        setToken(newToken);
        setUser({ login, role });
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated: !!token,
                user,
                token,
                login,
                logout,
                isLoading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
