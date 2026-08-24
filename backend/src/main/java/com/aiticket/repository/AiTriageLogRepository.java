package com.aiticket.repository;

import com.aiticket.model.AiTriageLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiTriageLogRepository extends JpaRepository<AiTriageLog, Long> {
    List<AiTriageLog> findByTicketIdOrderByCreatedAtDesc(Long ticketId);
}
