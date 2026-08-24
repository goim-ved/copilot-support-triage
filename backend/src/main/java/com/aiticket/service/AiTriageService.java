package com.aiticket.service;

import com.aiticket.dto.AiTriageResultDto;
import com.aiticket.model.AiTriageLog;
import com.aiticket.model.Ticket;
import com.aiticket.repository.AiTriageLogRepository;
import com.aiticket.repository.TicketRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class AiTriageService {

    private final AiPromptEngine aiPromptEngine;
    private final TicketRepository ticketRepository;
    private final AiTriageLogRepository aiTriageLogRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public AiTriageResultDto triageTicket(Long ticketId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found with id: " + ticketId));

        AiTriageResultDto triageResult = aiPromptEngine.triageQuery(ticket.getRawQuery());

        // Update ticket with AI insights
        ticket.setCategory(triageResult.getCategory());
        ticket.setSentiment(triageResult.getSentiment());
        ticket.setPriority(triageResult.getPriority());
        ticket.setUrgencyScore(triageResult.getUrgencyScore());
        ticket.setLatestAiDraft(triageResult.getResolutionDraft());

        try {
            ticket.setPainPointsJson(objectMapper.writeValueAsString(triageResult.getKeyPainPoints()));
        } catch (JsonProcessingException e) {
            log.error("Failed to serialize pain points", e);
        }

        ticketRepository.save(ticket);

        // Audit Log
        AiTriageLog auditLog = AiTriageLog.builder()
                .ticket(ticket)
                .promptUsed(triageResult.getSystemPromptUsed())
                .rawJsonResponse(triageResult.getStructuredJsonResponse())
                .processingTimeMs(triageResult.getProcessingTimeMs())
                .modelName("Enterprise-PromptEngine-v1")
                .wasFallback(triageResult.getIsFallback())
                .build();

        aiTriageLogRepository.save(auditLog);

        return triageResult;
    }
}
