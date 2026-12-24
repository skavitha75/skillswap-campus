package com.skillswap.campus.dto.user;

import com.skillswap.campus.entity.enums.ProficiencyLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SkillDto {
    private Long id;
    private String name;
    private String category;
    private ProficiencyLevel proficiencyLevel;
}
