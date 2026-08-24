package com.aiticket.dto;

import com.aiticket.model.enums.DraftTone;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefineDraftRequest {

    private DraftTone tone;
    private String customInstructions;
}
