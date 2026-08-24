package com.aiticket.config;

import com.aiticket.dto.TicketCreateRequest;
import com.aiticket.model.User;
import com.aiticket.model.enums.UserRole;
import com.aiticket.repository.UserRepository;
import com.aiticket.service.TicketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@Slf4j
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TicketService ticketService;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            log.info("Database already seeded. Skipping initial data population.");
            return;
        }

        log.info("Seeding initial Support Desk data (Users, Agents, & Sample Tickets with AI Triaging)...");

        // Seed Agents
        User agentAlex = userRepository.save(User.builder()
                .name("Alex Vance")
                .email("alex.vance@company.com")
                .role(UserRole.AGENT)
                .avatarUrl("https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80")
                .build());

        User agentSarah = userRepository.save(User.builder()
                .name("Sarah Jenkins")
                .email("sarah.jenkins@company.com")
                .role(UserRole.AGENT)
                .avatarUrl("https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80")
                .build());

        // Sample Customer Tickets to seed and trigger AI triaging

        // Ticket 1: Urgent Billing
        ticketService.createTicket(TicketCreateRequest.builder()
                .title("CRITICAL: Double charge $499 on monthly Enterprise subscription")
                .rawQuery("I checked my company card statement this morning and noticed invoice #INV-88301 was charged twice for $499.00! I am extremely frustrated. Cancel my account if this is not refunded immediately!")
                .customerEmail("david.miller@acme-corp.com")
                .customerName("David Miller")
                .build());

        // Ticket 2: Technical DB exception
        ticketService.createTicket(TicketCreateRequest.builder()
                .title("HikariCP ConnectionPoolTimeoutException (error 5003) under load")
                .rawQuery("Our backend cluster started throwing HikariCP ConnectionPoolTimeoutException code 5003 during peak traffic. Database latency spiked to 4500ms and requests are timing out.")
                .customerEmail("elena.rostova@techsolutions.io")
                .customerName("Elena Rostova")
                .build());

        // Ticket 3: Account SSO Access Lock
        ticketService.createTicket(TicketCreateRequest.builder()
                .title("SAML SSO Authentication Loop & Account Lockout")
                .rawQuery("When logging in via Okta SAML 2.0, our team members get stuck in a redirect loop and receive error 'INVALID_MFA_TOKEN'. 12 engineers are currently unable to access their workspaces.")
                .customerEmail("marcus.brooks@enterprise.org")
                .customerName("Marcus Brooks")
                .build());

        // Ticket 4: Feature Request Dark Mode
        ticketService.createTicket(TicketCreateRequest.builder()
                .title("Feature Request: Native Neomorphic Dark Mode & GraphQL API endpoints")
                .rawQuery("We love the dashboard! It would be awesome if you could add official support for Neomorphic dark mode theme toggle and native GraphQL endpoints for reporting.")
                .customerEmail("chloe.bennett@designlab.co")
                .customerName("Chloe Bennett")
                .build());

        // Ticket 5: General Inquiry
        ticketService.createTicket(TicketCreateRequest.builder()
                .title("Question regarding API rate limits for Webhook integrations")
                .rawQuery("Could you provide documentation on the default rate limits for incoming webhook endpoints? We are planning an upgrade to our sync frequency next week.")
                .customerEmail("liam.taylor@fintech.net")
                .customerName("Liam Taylor")
                .build());

        log.info("Data Seeding Complete! 5 realistic support tickets seeded with AI prompt triaging.");
    }
}
