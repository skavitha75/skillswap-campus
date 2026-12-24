package com.skillswap.campus.controller;

import com.skillswap.campus.dto.common.ApiResponse;
import com.skillswap.campus.dto.file.SharedFileDto;
import com.skillswap.campus.security.UserPrincipal;
import com.skillswap.campus.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.InvalidMediaTypeException;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<SharedFileDto>>> getProjectFiles(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId) {
        List<SharedFileDto> files = fileStorageService.getFilesByProject(userPrincipal.getId(), projectId);
        return ResponseEntity.ok(ApiResponse.success(files));
    }

    @PostMapping(value = "/project/{projectId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<SharedFileDto>> uploadFile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long projectId,
            @RequestParam("file") MultipartFile file) {
        SharedFileDto uploaded = fileStorageService.uploadFile(userPrincipal.getId(), projectId, file);
        return new ResponseEntity<>(ApiResponse.success("File uploaded successfully", uploaded), HttpStatus.CREATED);
    }

    @GetMapping("/{fileId}/download")
    public ResponseEntity<Resource> downloadFile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long fileId) {
        FileStorageService.FileDownload download = fileStorageService.downloadFile(userPrincipal.getId(), fileId);

        MediaType mediaType;
        try {
            mediaType = MediaType.parseMediaType(download.contentType());
        } catch (InvalidMediaTypeException ex) {
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        ContentDisposition contentDisposition = ContentDisposition.attachment()
                .filename(download.originalName(), StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, contentDisposition.toString())
                .header("X-Content-Type-Options", "nosniff")
                .body(download.resource());
    }

    @DeleteMapping("/{fileId}")
    public ResponseEntity<ApiResponse<Void>> deleteFile(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long fileId) {
        fileStorageService.deleteFile(userPrincipal.getId(), fileId);
        return ResponseEntity.ok(ApiResponse.success("File deleted successfully", null));
    }
}
