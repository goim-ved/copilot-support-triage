package com.aiticket.dto;

import com.aiticket.model.enums.SenderType;
import lombok.*;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageResponseDto {

    private Long id;
    private Long ticketId;
    private UserDto sender;
    private SenderType senderType;
    private String messageBody;
    private Boolean isInternalNote;
    private LocalDateTime createdAt;
}
