package com.skillswap.campus.service;

import com.skillswap.campus.dto.auth.AuthResponse;
import com.skillswap.campus.dto.auth.LoginRequest;
import com.skillswap.campus.dto.auth.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
