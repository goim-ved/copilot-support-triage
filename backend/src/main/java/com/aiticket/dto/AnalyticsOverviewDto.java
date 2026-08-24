package com.aiticket.dto;

import lombok.*;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsOverviewDto {

    private long totalTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private double avgResolutionTimeHours;
    private double avgTriageTimeSeconds;

    private Map<String, Long> priorityBreakdown;
    private Map<String, Long> categoryBreakdown;
    private Map<String, Long> sentimentBreakdown;
}
