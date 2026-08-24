package com.aiticket.dto;

import com.aiticket.model.enums.SenderType;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageCreateRequest {

    private Long senderId;
    private SenderType senderType;

    @NotBlank(message = "Message body cannot be empty")
    private String messageBody;

    private Boolean isInternalNote;
}
