package com.skillswap.campus.service;

import com.skillswap.campus.dto.file.SharedFileDto;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.SharedFile;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.SharedFileRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.impl.FileStorageServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mockito;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Path;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class FileStorageServiceImplTest {

    @TempDir
    Path tempDir;

    @Test
    void uploadFile_storesAllowedExtensionSafely() {
        SharedFileRepository fileRepo = Mockito.mock(SharedFileRepository.class);
        ProjectRepository projectRepo = Mockito.mock(ProjectRepository.class);
        TeamMemberRepository teamMemberRepo = Mockito.mock(TeamMemberRepository.class);
        UserRepository userRepo = Mockito.mock(UserRepository.class);

        FileStorageServiceImpl service = new FileStorageServiceImpl(
                fileRepo, projectRepo, teamMemberRepo, userRepo, tempDir.toString()
        );

        User creator = User.builder().id(1L).fullName("Alex").build();
        Project project = Project.builder().id(5L).title("Drone").creator(creator).build();
        MockMultipartFile file = new MockMultipartFile("file", "notes.md", "text/markdown", "# Sprint Notes".getBytes());

        when(projectRepo.findById(5L)).thenReturn(Optional.of(project));
        when(userRepo.findById(1L)).thenReturn(Optional.of(creator));
        when(fileRepo.save(any(SharedFile.class))).thenAnswer(inv -> {
            SharedFile sf = inv.getArgument(0);
            sf.setId(12L);
            return sf;
        });

        SharedFileDto uploaded = service.uploadFile(1L, 5L, file);
        assertEquals(12L, uploaded.getId());
        assertEquals("notes.md", uploaded.getName());
        assertEquals("/api/v1/files/12/download", uploaded.getDownloadUrl());
    }

    @Test
    void uploadFile_rejectsDisallowedExtension() {
        SharedFileRepository fileRepo = Mockito.mock(SharedFileRepository.class);
        ProjectRepository projectRepo = Mockito.mock(ProjectRepository.class);
        TeamMemberRepository teamMemberRepo = Mockito.mock(TeamMemberRepository.class);
        UserRepository userRepo = Mockito.mock(UserRepository.class);

        FileStorageServiceImpl service = new FileStorageServiceImpl(
                fileRepo, projectRepo, teamMemberRepo, userRepo, tempDir.toString()
        );

        User creator = User.builder().id(1L).fullName("Alex").build();
        Project project = Project.builder().id(5L).title("Drone").creator(creator).build();
        MockMultipartFile file = new MockMultipartFile("file", "script.exe", "application/octet-stream", "MZ".getBytes());

        when(projectRepo.findById(5L)).thenReturn(Optional.of(project));
        when(userRepo.findById(1L)).thenReturn(Optional.of(creator));

        assertThrows(BadRequestException.class, () -> service.uploadFile(1L, 5L, file));
        verify(fileRepo, never()).save(any());
    }

    @Test
    void uploadFile_rejectsNonTeamMember() {
        SharedFileRepository fileRepo = Mockito.mock(SharedFileRepository.class);
        ProjectRepository projectRepo = Mockito.mock(ProjectRepository.class);
        TeamMemberRepository teamMemberRepo = Mockito.mock(TeamMemberRepository.class);
        UserRepository userRepo = Mockito.mock(UserRepository.class);

        FileStorageServiceImpl service = new FileStorageServiceImpl(
                fileRepo, projectRepo, teamMemberRepo, userRepo, tempDir.toString()
        );

        User creator = User.builder().id(1L).fullName("Alex").build();
        Project project = Project.builder().id(5L).title("Drone").creator(creator).build();
        MockMultipartFile file = new MockMultipartFile("file", "notes.txt", "text/plain", "hi".getBytes());

        when(projectRepo.findById(5L)).thenReturn(Optional.of(project));

        assertThrows(ForbiddenException.class, () -> service.uploadFile(99L, 5L, file));
        verify(fileRepo, never()).save(any());
    }
}
