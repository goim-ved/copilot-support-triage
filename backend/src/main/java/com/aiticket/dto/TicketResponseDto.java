package com.aiticket.dto;

import com.aiticket.model.enums.Category;
import com.aiticket.model.enums.Priority;
import com.aiticket.model.enums.Sentiment;
import com.aiticket.model.enums.Status;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TicketResponseDto {

    private Long id;
    private String ticketNumber;
    private UserDto customer;
    private UserDto assignedAgent;
    private String title;
    private String rawQuery;
    private Status status;
    private Priority priority;
    private Category category;
    private Sentiment sentiment;
    private Integer urgencyScore;
    private List<String> painPoints;
    private String latestAiDraft;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<MessageResponseDto> messages;
}
