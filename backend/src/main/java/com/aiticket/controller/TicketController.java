package com.aiticket.controller;

import com.aiticket.dto.MessageCreateRequest;
import com.aiticket.dto.MessageResponseDto;
import com.aiticket.dto.TicketCreateRequest;
import com.aiticket.dto.TicketResponseDto;
import com.aiticket.model.enums.Category;
import com.aiticket.model.enums.Priority;
import com.aiticket.model.enums.Sentiment;
import com.aiticket.model.enums.Status;
import com.aiticket.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TicketController {

    private final TicketService ticketService;

    @GetMapping
    public ResponseEntity<List<TicketResponseDto>> getAllTickets(
            @RequestParam(required = false) Status status,
            @RequestParam(required = false) Priority priority,
            @RequestParam(required = false) Category category,
            @RequestParam(required = false) Sentiment sentiment,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(ticketService.getAllTickets(status, priority, category, sentiment, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TicketResponseDto> getTicketById(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getTicketById(id));
    }

    @PostMapping
    public ResponseEntity<TicketResponseDto> createTicket(@Valid @RequestBody TicketCreateRequest request) {
        TicketResponseDto created = ticketService.createTicket(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TicketResponseDto> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload) {
        String statusStr = payload.get("status");
        if (statusStr == null) {
            return ResponseEntity.badRequest().build();
        }
        Status status = Status.valueOf(statusStr.toUpperCase());
        return ResponseEntity.ok(ticketService.updateTicketStatus(id, status));
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<MessageResponseDto> addMessage(
            @PathVariable Long id,
            @Valid @RequestBody MessageCreateRequest request) {
        MessageResponseDto message = ticketService.addMessage(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(message);
    }
}
