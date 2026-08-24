package com.aiticket.dto;

import com.aiticket.model.enums.Category;
import com.aiticket.model.enums.Priority;
import com.aiticket.model.enums.Sentiment;
import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiTriageResultDto {

    private Priority priority;
    private Sentiment sentiment;
    private Category category;
    private Integer urgencyScore; // 1-10
    private List<String> keyPainPoints;
    private String suggestedAction;
    private String resolutionDraft;
    private Long processingTimeMs;
    private String systemPromptUsed;
    private String structuredJsonResponse;
    private Boolean isFallback;
}
