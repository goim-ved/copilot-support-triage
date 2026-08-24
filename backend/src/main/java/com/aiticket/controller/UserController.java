package com.aiticket.controller;

import com.aiticket.dto.UserDto;
import com.aiticket.model.User;
import com.aiticket.model.enums.UserRole;
import com.aiticket.repository.UserRepository;
import com.aiticket.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;
    private final TicketService ticketService;

    @GetMapping
    public ResponseEntity<List<UserDto>> getAllUsers(@RequestParam(required = false) UserRole role) {
        List<User> users = (role != null) ? userRepository.findByRole(role) : userRepository.findAll();
        return ResponseEntity.ok(users.stream().map(ticketService::mapToUserDto).toList());
    }
}
