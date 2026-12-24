package com.skillswap.campus.service.impl;

import com.skillswap.campus.dto.file.SharedFileDto;
import com.skillswap.campus.entity.Project;
import com.skillswap.campus.entity.SharedFile;
import com.skillswap.campus.entity.User;
import com.skillswap.campus.exception.BadRequestException;
import com.skillswap.campus.exception.ForbiddenException;
import com.skillswap.campus.exception.ResourceNotFoundException;
import com.skillswap.campus.repository.ProjectRepository;
import com.skillswap.campus.repository.SharedFileRepository;
import com.skillswap.campus.repository.TeamMemberRepository;
import com.skillswap.campus.repository.UserRepository;
import com.skillswap.campus.service.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class FileStorageServiceImpl implements FileStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            ".pdf", ".doc", ".docx", ".txt", ".md",
            ".png", ".jpg", ".jpeg", ".gif", ".webp",
            ".zip", ".csv", ".json",
            ".java", ".ts", ".tsx", ".js", ".py"
    );

    private final SharedFileRepository sharedFileRepository;
    private final ProjectRepository projectRepository;
    private final TeamMemberRepository teamMemberRepository;
    private final UserRepository userRepository;
    private final Path uploadRootDir;

    public FileStorageServiceImpl(
            SharedFileRepository sharedFileRepository,
            ProjectRepository projectRepository,
            TeamMemberRepository teamMemberRepository,
            UserRepository userRepository,
            @Value("${app.upload.dir:uploads}") String uploadDir) {
        this.sharedFileRepository = sharedFileRepository;
        this.projectRepository = projectRepository;
        this.teamMemberRepository = teamMemberRepository;
        this.userRepository = userRepository;
        this.uploadRootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    @Transactional(readOnly = true)
    public List<SharedFileDto> getFilesByProject(Long userId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));
        verifyTeamAccess(project, userId);

        return sharedFileRepository.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SharedFileDto uploadFile(Long userId, Long projectId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file must not be empty");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));
        verifyTeamAccess(project, userId);

        User uploader = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        String rawName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.txt";
        String cleanOriginalName = sanitizeOriginalFilename(rawName);
        String extension = extractExtension(cleanOriginalName);

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("File type is not permitted: " + extension);
        }

        String storedFilename = UUID.randomUUID() + extension;
        Path targetPath = resolveSafePath(storedFilename);

        try {
            Files.createDirectories(uploadRootDir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file", ex);
        }

        String contentType = StringUtils.hasText(file.getContentType())
                ? file.getContentType()
                : "application/octet-stream";

        SharedFile metadata = SharedFile.builder()
                .project(project)
                .uploadedBy(uploader)
                .originalName(cleanOriginalName)
                .storedFilename(storedFilename)
                .contentType(contentType)
                .fileSizeBytes(file.getSize())
                .fileCategory(categorizeExtension(extension))
                .build();

        return mapToDto(sharedFileRepository.save(metadata));
    }

    @Override
    @Transactional(readOnly = true)
    public FileDownload downloadFile(Long userId, Long fileId) {
        SharedFile metadata = sharedFileRepository.findById(fileId)
                .orElseThrow(() -> new ResourceNotFoundException("SharedFile", "id", fileId));
        verifyTeamAccess(metadata.getProject(), userId);

        Path targetPath = resolveSafePath(metadata.getStoredFilename());
        try {
            Resource resource = new UrlResource(targetPath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("File content not found on storage");
            }
            return new FileDownload(resource, metadata.getOriginalName(), metadata.getContentType());
        } catch (MalformedURLException ex) {
            throw new IllegalStateException("Could not resolve file path", ex);
        }
    }

    @Override
    @Transactional
    public void deleteFile(Long userId, Long fileId) {
        SharedFile metadata = sharedFileRepository.findById(fileId)
                .orElseThrow(() -> new ResourceNotFoundException("SharedFile", "id", fileId));

        boolean isUploader = metadata.getUploadedBy().getId().equals(userId);
        boolean isCreator = metadata.getProject().getCreator().getId().equals(userId);
        if (!isUploader && !isCreator) {
            throw new ForbiddenException("Only the file uploader or project creator can delete this file");
        }

        Path targetPath = resolveSafePath(metadata.getStoredFilename());
        try {
            Files.deleteIfExists(targetPath);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to remove stored file", ex);
        }
        sharedFileRepository.delete(metadata);
    }

    private Path resolveSafePath(String storedFilename) {
        Path resolved = uploadRootDir.resolve(storedFilename).normalize();
        if (!resolved.startsWith(uploadRootDir)) {
            throw new ForbiddenException("Invalid file storage path");
        }
        return resolved;
    }

    private String sanitizeOriginalFilename(String filename) {
        String baseName = Paths.get(filename.replace("\\", "/")).getFileName().toString();
        String cleaned = baseName.replaceAll("[\\r\\n\"\\\\/]+", "_").trim();
        return cleaned.isEmpty() ? "file.txt" : cleaned;
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) {
            throw new BadRequestException("Uploaded file must include a valid file extension");
        }
        return filename.substring(idx).toLowerCase(Locale.ROOT);
    }

    private String categorizeExtension(String extension) {
        return switch (extension) {
            case ".pdf" -> "PDF";
            case ".doc", ".docx", ".txt", ".md", ".csv" -> "DOCX";
            case ".zip" -> "ZIP";
            case ".png", ".jpg", ".jpeg", ".gif", ".webp" -> "IMAGE";
            default -> "CODE";
        };
    }

    private String formatBytes(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format(Locale.ROOT, "%.1f KB", bytes / 1024.0);
        return String.format(Locale.ROOT, "%.1f MB", bytes / (1024.0 * 1024.0));
    }

    private void verifyTeamAccess(Project project, Long userId) {
        boolean isCreator = project.getCreator().getId().equals(userId);
        boolean isMember = project.getTeam() != null &&
                teamMemberRepository.existsByTeamIdAndUserId(project.getTeam().getId(), userId);
        if (!isCreator && !isMember) {
            throw new ForbiddenException("Only project team members can access project files");
        }
    }

    private SharedFileDto mapToDto(SharedFile file) {
        return SharedFileDto.builder()
                .id(file.getId())
                .projectId(file.getProject().getId())
                .name(file.getOriginalName())
                .fileSizeBytes(file.getFileSizeBytes())
                .sizeLabel(formatBytes(file.getFileSizeBytes()))
                .type(file.getFileCategory())
                .contentType(file.getContentType())
                .uploadedById(file.getUploadedBy().getId())
                .uploadedByName(file.getUploadedBy().getFullName())
                .downloadUrl("/api/v1/files/" + file.getId() + "/download")
                .createdAt(file.getCreatedAt())
                .build();
    }
}
