package com.aiticket.repository;

import com.aiticket.model.Ticket;
import com.aiticket.model.enums.Category;
import com.aiticket.model.enums.Priority;
import com.aiticket.model.enums.Sentiment;
import com.aiticket.model.enums.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {

    Optional<Ticket> findByTicketNumber(String ticketNumber);

    List<Ticket> findByStatusOrderByCreatedAtDesc(Status status);

    @Query("SELECT t FROM Ticket t WHERE " +
            "(:status IS NULL OR t.status = :status) AND " +
            "(:priority IS NULL OR t.priority = :priority) AND " +
            "(:category IS NULL OR t.category = :category) AND " +
            "(:sentiment IS NULL OR t.sentiment = :sentiment) AND " +
            "(:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.rawQuery) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.ticketNumber) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "ORDER BY t.createdAt DESC")
    List<Ticket> findWithFilters(
            @Param("status") Status status,
            @Param("priority") Priority priority,
            @Param("category") Category category,
            @Param("sentiment") Sentiment sentiment,
            @Param("search") String search
    );

    long countByStatus(Status status);
    long countByPriority(Priority priority);
    long countBySentiment(Sentiment sentiment);
    long countByCategory(Category category);
}
