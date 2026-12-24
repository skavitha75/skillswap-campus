package com.skillswap.campus.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void publicProjectsList_isAccessibleWithoutAuth() throws Exception {
        mockMvc.perform(get("/api/v1/projects"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void myProjects_requiresAuthenticationAndSerializesTimestamp() throws Exception {
        mockMvc.perform(get("/api/v1/projects/my-projects"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void projectMatches_requiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/projects/matches"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void userProfile_requiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/users/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void authMe_requiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void adminEndpoint_forbidsStudentRole() throws Exception {
        mockMvc.perform(get("/api/v1/admin/stats"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void mentorEndpoint_forbidsStudentRole() throws Exception {
        mockMvc.perform(get("/api/v1/mentor/overview"))
                .andExpect(status().isForbidden());
    }

    @Test
    @WithMockUser(roles = "MENTOR")
    void mentorEndpoint_allowsMentorRole() throws Exception {
        mockMvc.perform(get("/api/v1/mentor/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
