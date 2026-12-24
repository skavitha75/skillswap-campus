package com.skillswap.campus.service;

import com.skillswap.campus.dto.file.SharedFileDto;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FileStorageService {

    record FileDownload(Resource resource, String originalName, String contentType) {}

    List<SharedFileDto> getFilesByProject(Long userId, Long projectId);
    SharedFileDto uploadFile(Long userId, Long projectId, MultipartFile file);
    FileDownload downloadFile(Long userId, Long fileId);
    void deleteFile(Long userId, Long fileId);
}
