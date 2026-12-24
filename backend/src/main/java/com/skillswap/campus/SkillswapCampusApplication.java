package com.skillswap.campus;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * SkillSwap Campus Backend
 * Skill-Based Student Project Collaboration and Team Formation Platform
 * Main Spring Boot Application Entry Point
 */
@SpringBootApplication
@EnableJpaAuditing
public class SkillswapCampusApplication {

    public static void main(String[] args) {
        SpringApplication.run(SkillswapCampusApplication.class, args);
        System.out.println("=================================================");
        System.out.println(" SkillSwap Campus Backend started successfully!");
        System.out.println(" REST API accessible at: http://localhost:8080/api/v1");
        System.out.println("=================================================");
    }
}
