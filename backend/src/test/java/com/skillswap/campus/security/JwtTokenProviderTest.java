package com.skillswap.campus.security;

import com.skillswap.campus.entity.User;
import com.skillswap.campus.entity.enums.Role;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider buildProvider(String secret, long expirationMs) {
        JwtTokenProvider provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(provider, "jwtSecret", secret);
        ReflectionTestUtils.setField(provider, "jwtExpirationInMs", expirationMs);
        provider.init();
        return provider;
    }

    private Authentication sampleAuth() {
        User user = User.builder()
                .id(42L)
                .email("alex@campus.edu")
                .password("hashed")
                .fullName("Alex Chen")
                .role(Role.ROLE_STUDENT)
                .build();
        UserPrincipal principal = UserPrincipal.create(user);
        return new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
    }

    @Test
    void generateAndValidateToken_roundTripSucceeds() {
        JwtTokenProvider provider = buildProvider("a-very-strong-test-secret-with-more-than-32-bytes", 60_000L);
        String token = provider.generateToken(sampleAuth());

        assertTrue(provider.validateToken(token));
        assertEquals(42L, provider.getUserIdFromJWT(token));
    }

    @Test
    void init_failsFastWhenSecretTooShort() {
        JwtTokenProvider provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(provider, "jwtSecret", "short-secret");
        ReflectionTestUtils.setField(provider, "jwtExpirationInMs", 60_000L);

        assertThrows(IllegalStateException.class, provider::init);
    }

    @Test
    void init_failsFastWhenSecretBlank() {
        JwtTokenProvider provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(provider, "jwtSecret", "   ");
        ReflectionTestUtils.setField(provider, "jwtExpirationInMs", 60_000L);

        assertThrows(IllegalStateException.class, provider::init);
    }

    @Test
    void validateToken_rejectsMalformedToken() {
        JwtTokenProvider provider = buildProvider("a-very-strong-test-secret-with-more-than-32-bytes", 60_000L);
        assertFalse(provider.validateToken("not.a.valid.jwt"));
    }
}
