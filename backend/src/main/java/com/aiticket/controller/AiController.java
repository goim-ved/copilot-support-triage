package com.aiticket.controller;

import com.aiticket.dto.AiTriageResultDto;
import com.aiticket.dto.RefineDraftRequest;
import com.aiticket.dto.TicketResponseDto;
import com.aiticket.service.AiPromptEngine;
import com.aiticket.service.AiTriageService;
import com.aiticket.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AiController {

    private final AiTriageService aiTriageService;
    private final AiPromptEngine aiPromptEngine;
    private final TicketService ticketService;

    @PostMapping("/triage/{ticketId}")
    public ResponseEntity<AiTriageResultDto> triageTicket(@PathVariable Long ticketId) {
        AiTriageResultDto result = aiTriageService.triageTicket(ticketId);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/refine-draft")
    public ResponseEntity<Map<String, String>> refineDraft(@RequestBody RefineDraftRequest request) {
        String currentDraft = request.getCustomInstructions(); // Or current draft string passed
        String refined = aiPromptEngine.refineDraft(currentDraft, request.getTone(), null);
        return ResponseEntity.ok(Map.of("refinedDraft", refined));
    }

    @PostMapping("/analyze-text")
    public ResponseEntity<AiTriageResultDto> analyzeRawText(@RequestBody Map<String, String> payload) {
        String rawQuery = payload.get("rawQuery");
        if (rawQuery == null || rawQuery.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        AiTriageResultDto result = aiPromptEngine.triageQuery(rawQuery);
        return ResponseEntity.ok(result);
    }
}
