package com.aiticket.service;

import com.aiticket.dto.*;
import com.aiticket.model.*;
import com.aiticket.model.enums.*;
import com.aiticket.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final TicketMessageRepository messageRepository;
    private final AiTriageService aiTriageService;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<TicketResponseDto> getAllTickets(Status status, Priority priority, Category category, Sentiment sentiment, String search) {
        List<Ticket> tickets = ticketRepository.findWithFilters(status, priority, category, sentiment, search);
        return tickets.stream().map(this::mapToTicketResponseDto).toList();
    }

    @Transactional(readOnly = true)
    public TicketResponseDto getTicketById(Long id) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found with id: " + id));
        return mapToTicketResponseDto(ticket);
    }

    @Transactional
    public TicketResponseDto createTicket(TicketCreateRequest request) {
        // Find or create customer
        String customerEmail = (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank())
                ? request.getCustomerEmail() : "customer@example.com";
        String customerName = (request.getCustomerName() != null && !request.getCustomerName().isBlank())
                ? request.getCustomerName() : "Valued Customer";

        User customer = userRepository.findByEmail(customerEmail)
                .orElseGet(() -> userRepository.save(User.builder()
                        .email(customerEmail)
                        .name(customerName)
                        .role(UserRole.CUSTOMER)
                        .avatarUrl("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80")
                        .build()));

        String ticketNumber = "TCK-" + (System.currentTimeMillis() % 1000000);

        Ticket ticket = Ticket.builder()
                .ticketNumber(ticketNumber)
                .customer(customer)
                .title(request.getTitle())
                .rawQuery(request.getRawQuery())
                .status(Status.OPEN)
                .priority(Priority.MEDIUM) // Default before AI triage
                .category(Category.GENERAL)
                .sentiment(Sentiment.NEUTRAL)
                .urgencyScore(5)
                .build();

        ticket = ticketRepository.save(ticket);

        // Add initial customer message to thread
        TicketMessage initialMsg = TicketMessage.builder()
                .ticket(ticket)
                .sender(customer)
                .senderType(SenderType.CUSTOMER)
                .messageBody(request.getRawQuery())
                .isInternalNote(false)
                .build();

        messageRepository.save(initialMsg);

        // Trigger automatic AI Triaging immediately
        aiTriageService.triageTicket(ticket.getId());

        // Refresh entity
        ticket = ticketRepository.findById(ticket.getId()).orElse(ticket);

        return mapToTicketResponseDto(ticket);
    }

    @Transactional
    public TicketResponseDto updateTicketStatus(Long id, Status status) {
        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found with id: " + id));

        ticket.setStatus(status);
        ticket = ticketRepository.save(ticket);
        return mapToTicketResponseDto(ticket);
    }

    @Transactional
    public MessageResponseDto addMessage(Long ticketId, MessageCreateRequest request) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Ticket not found with id: " + ticketId));

        User sender = null;
        if (request.getSenderId() != null) {
            sender = userRepository.findById(request.getSenderId()).orElse(null);
        }

        SenderType senderType = request.getSenderType() != null ? request.getSenderType() : SenderType.AGENT;
        if (sender == null && senderType == SenderType.AGENT) {
            // Find default agent
            sender = userRepository.findByRole(UserRole.AGENT).stream().findFirst().orElse(null);
        }

        TicketMessage msg = TicketMessage.builder()
                .ticket(ticket)
                .sender(sender)
                .senderType(senderType)
                .messageBody(request.getMessageBody())
                .isInternalNote(request.getIsInternalNote() != null && request.getIsInternalNote())
                .build();

        msg = messageRepository.save(msg);

        // Update ticket status to IN_PROGRESS if agent replied and status was OPEN
        if (senderType == SenderType.AGENT && ticket.getStatus() == Status.OPEN) {
            ticket.setStatus(Status.IN_PROGRESS);
            ticketRepository.save(ticket);
        }

        return mapToMessageResponseDto(msg);
    }

    public TicketResponseDto mapToTicketResponseDto(Ticket ticket) {
        List<String> painPoints = new ArrayList<>();
        if (ticket.getPainPointsJson() != null && !ticket.getPainPointsJson().isBlank()) {
            try {
                painPoints = objectMapper.readValue(ticket.getPainPointsJson(), new TypeReference<List<String>>() {});
            } catch (Exception e) {
                log.warn("Failed to parse painPointsJson for ticket id: {}", ticket.getId());
            }
        }

        List<MessageResponseDto> messages = messageRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId())
                .stream()
                .map(this::mapToMessageResponseDto)
                .toList();

        return TicketResponseDto.builder()
                .id(ticket.getId())
                .ticketNumber(ticket.getTicketNumber())
                .customer(mapToUserDto(ticket.getCustomer()))
                .assignedAgent(mapToUserDto(ticket.getAssignedAgent()))
                .title(ticket.getTitle())
                .rawQuery(ticket.getRawQuery())
                .status(ticket.getStatus())
                .priority(ticket.getPriority())
                .category(ticket.getCategory())
                .sentiment(ticket.getSentiment())
                .urgencyScore(ticket.getUrgencyScore())
                .painPoints(painPoints)
                .latestAiDraft(ticket.getLatestAiDraft())
                .createdAt(ticket.getCreatedAt())
                .updatedAt(ticket.getUpdatedAt())
                .messages(messages)
                .build();
    }

    public MessageResponseDto mapToMessageResponseDto(TicketMessage msg) {
        return MessageResponseDto.builder()
                .id(msg.getId())
                .ticketId(msg.getTicket().getId())
                .sender(mapToUserDto(msg.getSender()))
                .senderType(msg.getSenderType())
                .messageBody(msg.getMessageBody())
                .isInternalNote(msg.getIsInternalNote())
                .createdAt(msg.getCreatedAt())
                .build();
    }

    public UserDto mapToUserDto(User user) {
        if (user == null) return null;
        return UserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .avatarUrl(user.getAvatarUrl())
                .build();
    }
}
