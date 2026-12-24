package com.skillswap.campus.dto.file;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SharedFileDto {
    private Long id;
    private Long projectId;
    private String name;
    private Long fileSizeBytes;
    private String sizeLabel;
    private String type;
    private String contentType;
    private Long uploadedById;
    private String uploadedByName;
    private String downloadUrl;
    private LocalDateTime createdAt;
}
