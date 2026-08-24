package com.aiticket.service;

import com.aiticket.dto.AiTriageResultDto;
import com.aiticket.model.enums.Category;
import com.aiticket.model.enums.DraftTone;
import com.aiticket.model.enums.Priority;
import com.aiticket.model.enums.Sentiment;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class AiPromptEngine {

    private final ObjectMapper objectMapper;

    @Value("${ai.llm.provider:gemini}")
    private String provider;

    @Value("${ai.llm.api-key:mock-key}")
    private String apiKey;

    @Value("${ai.llm.model:gemini-1.5-flash}")
    private String modelName;

    /**
     * System prompt with few-shot exemplars for structured JSON triaging.
     */
    public String buildFewShotSystemPrompt() {
        return """
                You are an Enterprise Support Triage AI Copilot.
                Analyze the incoming raw customer query and output a STRICT JSON object matching the required schema. Do not include markdown code block syntax.
                
                FEW-SHOT EXAMPLES:
                
                Example 1:
                Input: "I was double charged $299 on my credit card this morning for subscription invoice #INV-9901! I am furious and need an immediate refund right now!"
                Output:
                {
                  "priority": "URGENT",
                  "sentiment": "FRUSTRATED",
                  "category": "BILLING",
                  "urgency_score": 9,
                  "key_pain_points": ["Double charged $299", "Unrecognized invoice #INV-9901", "Demanding immediate refund"],
                  "suggested_action": "Verify transaction history in Stripe dashboard and issue immediate refund for duplicate charge.",
                  "resolution_draft": "Hello! I sincerely apologize for the frustration caused by the duplicate $299 charge on invoice #INV-9901. I have escalated this directly to our billing team to process your refund immediately. You will see the credit back on your card within 2-3 business days."
                }
                
                Example 2:
                Input: "Our database connection pool is throwing ConnectionTimeoutException error code 5003 under heavy traffic since 2:00 PM UTC."
                Output:
                {
                  "priority": "HIGH",
                  "sentiment": "NEGATIVE",
                  "category": "TECHNICAL",
                  "urgency_score": 8,
                  "key_pain_points": ["ConnectionTimeoutException in connection pool", "Error code 5003", "Happening under heavy load"],
                  "suggested_action": "Check HikariCP pool max connections, review slow query logs, and scale database replica count.",
                  "resolution_draft": "Hello Team. Thank you for reporting the ConnectionTimeoutException (error 5003). Please increase your HikariCP max-pool-size configuration from 10 to 50 and check slow query logs in your dashboard."
                }
                
                REQUIRED JSON SCHEMA:
                {
                  "priority": "URGENT" | "HIGH" | "MEDIUM" | "LOW",
                  "sentiment": "FRUSTRATED" | "NEGATIVE" | "NEUTRAL" | "POSITIVE",
                  "category": "BILLING" | "TECHNICAL" | "ACCOUNT" | "FEATURE_REQUEST" | "GENERAL",
                  "urgency_score": integer (1-10),
                  "key_pain_points": [string],
                  "suggested_action": string,
                  "resolution_draft": string
                }
                """;
    }

    /**
     * Executes AI triaging via live Gemini API if API key is provided, with NLP heuristic fallback.
     */
    public AiTriageResultDto triageQuery(String rawQuery) {
        long startTime = System.currentTimeMillis();
        String systemPrompt = buildFewShotSystemPrompt();

        // Attempt Live Gemini LLM call if configured
        AiTriageResultDto result = callGeminiApi(systemPrompt, rawQuery);

        if (result != null) {
            long duration = System.currentTimeMillis() - startTime;
            result.setProcessingTimeMs(duration);
            result.setSystemPromptUsed(systemPrompt);
            result.setIsFallback(false);
            log.info("Successfully triaged query using live Gemini API in {} ms", duration);
            return result;
        }

        // Fallback to Heuristic NLP Engine
        log.info("Executing Heuristic NLP Engine fallback for query triaging");
        result = analyzeWithHeuristicNlp(rawQuery);
        long duration = System.currentTimeMillis() - startTime;
        result.setProcessingTimeMs(duration);
        result.setSystemPromptUsed(systemPrompt);
        result.setIsFallback(true);

        try {
            String jsonOutput = objectMapper.writeValueAsString(result);
            result.setStructuredJsonResponse(jsonOutput);
        } catch (Exception e) {
            log.error("Failed to serialize triage result to JSON", e);
        }

        return result;
    }

    /**
     * Live Gemini REST API Integration.
     */
    private AiTriageResultDto callGeminiApi(String systemPrompt, String rawQuery) {
        if (apiKey == null || apiKey.isBlank() || "mock-key".equalsIgnoreCase(apiKey)) {
            return null;
        }

        try {
            String fullPrompt = systemPrompt + "\n\nANALYZE THE FOLLOWING USER QUERY AND RESPOND ONLY WITH THE REQUIRED JSON OBJECT:\nUser Query: \"" + rawQuery.replace("\"", "\\\"") + "\"";

            Map<String, Object> part = Map.of("text", fullPrompt);
            Map<String, Object> content = Map.of("parts", List.of(part));
            Map<String, Object> genConfig = Map.of("responseMimeType", "application/json", "temperature", 0.2);
            Map<String, Object> reqBodyMap = Map.of("contents", List.of(content), "generationConfig", genConfig);

            String requestJson = objectMapper.writeValueAsString(reqBodyMap);

            String modelToCall = (modelName != null && !modelName.isBlank()) ? modelName : "gemini-1.5-flash";
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + modelToCall + ":generateContent?key=" + apiKey;

            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(10))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestJson, StandardCharsets.UTF_8))
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                JsonNode root = objectMapper.readTree(response.body());
                JsonNode candidateText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text");
                if (candidateText != null && !candidateText.asText().isBlank()) {
                    String jsonText = candidateText.asText().trim();
                    if (jsonText.startsWith("```json")) {
                        jsonText = jsonText.substring(7);
                    }
                    if (jsonText.startsWith("```")) {
                        jsonText = jsonText.substring(3);
                    }
                    if (jsonText.endsWith("```")) {
                        jsonText = jsonText.substring(0, jsonText.length() - 3);
                    }
                    jsonText = jsonText.trim();

                    JsonNode parsed = objectMapper.readTree(jsonText);

                    Priority priority = parsePriority(parsed.path("priority").asText("MEDIUM"));
                    Sentiment sentiment = parseSentiment(parsed.path("sentiment").asText("NEUTRAL"));
                    Category category = parseCategory(parsed.path("category").asText("GENERAL"));
                    int urgencyScore = parsed.path("urgency_score").asInt(5);

                    List<String> painPoints = new ArrayList<>();
                    if (parsed.has("key_pain_points") && parsed.path("key_pain_points").isArray()) {
                        parsed.path("key_pain_points").forEach(node -> painPoints.add(node.asText()));
                    }

                    String action = parsed.path("suggested_action").asText("Review support desk logs");
                    String draft = parsed.path("resolution_draft").asText("Hello, thank you for reaching out.");

                    return AiTriageResultDto.builder()
                            .category(category)
                            .sentiment(sentiment)
                            .priority(priority)
                            .urgencyScore(urgencyScore)
                            .keyPainPoints(painPoints)
                            .suggestedAction(action)
                            .resolutionDraft(draft)
                            .structuredJsonResponse(jsonText)
                            .isFallback(false)
                            .build();
                }
            } else {
                log.warn("Gemini API returned status code {}: {}", response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.error("Failed calling Gemini API. Falling back to heuristic NLP engine", e);
        }
        return null;
    }

    private Priority parsePriority(String val) {
        try {
            return Priority.valueOf(val.toUpperCase(Locale.ROOT));
        } catch (Exception e) {
            return Priority.HIGH;
        }
    }

    private Sentiment parseSentiment(String val) {
        try {
            return Sentiment.valueOf(val.toUpperCase(Locale.ROOT));
        } catch (Exception e) {
            return Sentiment.NEUTRAL;
        }
    }

    private Category parseCategory(String val) {
        try {
            return Category.valueOf(val.toUpperCase(Locale.ROOT));
        } catch (Exception e) {
            return Category.GENERAL;
        }
    }

    /**
     * Advanced heuristic NLP analysis engine.
     */
    private AiTriageResultDto analyzeWithHeuristicNlp(String query) {
        String lower = query.toLowerCase(Locale.ROOT);

        Category category = detectCategory(lower);
        Sentiment sentiment = detectSentiment(lower);
        Priority priority = detectPriority(lower, category, sentiment);
        int urgencyScore = calculateUrgencyScore(lower, priority, sentiment);
        List<String> painPoints = extractPainPoints(query, category, sentiment);
        String action = generateSuggestedAction(category, priority);
        String draft = generateInitialDraft(category, sentiment, query);

        return AiTriageResultDto.builder()
                .category(category)
                .sentiment(sentiment)
                .priority(priority)
                .urgencyScore(urgencyScore)
                .keyPainPoints(painPoints)
                .suggestedAction(action)
                .resolutionDraft(draft)
                .build();
    }

    private Category detectCategory(String text) {
        if (text.contains("charge") || text.contains("refund") || text.contains("billing") ||
                text.contains("credit card") || text.contains("invoice") || text.contains("subscription") || text.contains("payment")) {
            return Category.BILLING;
        }
        if (text.contains("error") || text.contains("exception") || text.contains("crash") ||
                text.contains("bug") || text.contains("500") || text.contains("database") || text.contains("api") || text.contains("timeout")) {
            return Category.TECHNICAL;
        }
        if (text.contains("password") || text.contains("login") || text.contains("mfa") ||
                text.contains("account") || text.contains("lock") || text.contains("permission") || text.contains("sso")) {
            return Category.ACCOUNT;
        }
        if (text.contains("feature") || text.contains("add") || text.contains("support for") ||
                text.contains("request") || text.contains("would be great")) {
            return Category.FEATURE_REQUEST;
        }
        return Category.GENERAL;
    }

    private Sentiment detectSentiment(String text) {
        if (text.contains("furious") || text.contains("unacceptable") || text.contains("ridiculous") ||
                text.contains("cancel my account") || text.contains("terrible") || text.contains("hate") || text.contains("lawyer")) {
            return Sentiment.FRUSTRATED;
        }
        if (text.contains("issue") || text.contains("broken") || text.contains("failed") ||
                text.contains("not working") || text.contains("disappointed") || text.contains("wrong")) {
            return Sentiment.NEGATIVE;
        }
        if (text.contains("thank") || text.contains("love") || text.contains("great") || text.contains("awesome") || text.contains("appreciate")) {
            return Sentiment.POSITIVE;
        }
        return Sentiment.NEUTRAL;
    }

    private Priority detectPriority(String text, Category category, Sentiment sentiment) {
        if (sentiment == Sentiment.FRUSTRATED || text.contains("urgent") || text.contains("asap") ||
                text.contains("down") || text.contains("critical") || text.contains("security")) {
            return Priority.URGENT;
        }
        if (category == Category.BILLING || category == Category.TECHNICAL || sentiment == Sentiment.NEGATIVE) {
            return Priority.HIGH;
        }
        if (category == Category.ACCOUNT) {
            return Priority.MEDIUM;
        }
        return Priority.LOW;
    }

    private int calculateUrgencyScore(String text, Priority priority, Sentiment sentiment) {
        int base = switch (priority) {
            case URGENT -> 9;
            case HIGH -> 7;
            case MEDIUM -> 5;
            case LOW -> 3;
        };
        if (sentiment == Sentiment.FRUSTRATED) base = Math.min(10, base + 1);
        return base;
    }

    private List<String> extractPainPoints(String query, Category category, Sentiment sentiment) {
        List<String> points = new ArrayList<>();
        if (query.length() > 20) {
            points.add("Customer issue summary: " + (query.length() > 80 ? query.substring(0, 80) + "..." : query));
        } else {
            points.add("Query brevity requires follow-up details.");
        }
        points.add("Domain classification: " + category.name());
        points.add("Detected customer emotional tone: " + sentiment.name());
        return points;
    }

    private String generateSuggestedAction(Category category, Priority priority) {
        return switch (category) {
            case BILLING -> "Inspect Stripe/Payment gateway records, verify duplicate invoice status, and execute refund or credit balance.";
            case TECHNICAL -> "Review error stack traces in Datadog/CloudWatch, check connection limits, and provide step-by-step resolution.";
            case ACCOUNT -> "Verify user authentication logs, send secure password reset link, or update 2FA settings in admin portal.";
            case FEATURE_REQUEST -> "Log feature request in Product Backlog (Jira) and inform user of roadmap consideration.";
            case GENERAL -> "Provide standard support documentation link and offer personalized guidance.";
        };
    }

    private String generateInitialDraft(Category category, Sentiment sentiment, String query) {
        String greeting = (sentiment == Sentiment.FRUSTRATED || sentiment == Sentiment.NEGATIVE)
                ? "Hello, thank you for reaching out. I am truly sorry for the inconvenience this issue has caused you."
                : "Hello! Thank you for reaching out to our support team.";

        String body = switch (category) {
            case BILLING -> "I have flagged your billing query with priority. Our finance department is currently reviewing your recent invoice transactions to ensure any discrepancies are rectified immediately.";
            case TECHNICAL -> "Our engineering team has received your technical report. We are actively inspecting backend system logs and services to help resolve this issue quickly.";
            case ACCOUNT -> "I understand you need assistance with your account. I have initiated a secure account review to help restore your access as soon as possible.";
            case FEATURE_REQUEST -> "Thank you for sharing your feedback and suggestion! Our product team regularly reviews user ideas to shape our upcoming roadmap.";
            case GENERAL -> "I've reviewed your request and am happy to assist you today.";
        };

        return greeting + "\n\n" + body + "\n\nIf you have any additional details or error logs to share, please reply directly to this thread.";
    }

    /**
     * Refines draft based on desired tone.
     */
    public String refineDraft(String currentDraft, DraftTone tone, String customInstructions) {
        if (tone == null) tone = DraftTone.EMPATHETIC;

        StringBuilder sb = new StringBuilder();

        switch (tone) {
            case EMPATHETIC -> {
                sb.append("Hi there,\n\nI completely understand how frustrating this situation must be for you, and I want to assure you that resolving this is our top priority.\n\n");
                sb.append(stripGreeting(currentDraft));
                sb.append("\n\nPlease rest assured we are standing by to assist you every step of the way.");
            }
            case TECHNICAL -> {
                sb.append("Technical Diagnostics Summary:\n\n");
                sb.append("Status: Inquiry Received & Processing\n");
                sb.append("Action Taken: Escalated to Level-2 Engineering / Infrastructure Team.\n\n");
                sb.append(stripGreeting(currentDraft));
                sb.append("\n\nStack traces or network diagnostic logs can be attached directly to this ticket.");
            }
            case CONCISE -> {
                sb.append("Hello,\n\nWe have received your ticket and taken action.\n\n");
                sb.append(stripGreeting(currentDraft));
                sb.append("\n\nWe will update you as soon as further progress occurs.");
            }
            case FORMAL -> {
                sb.append("Dear Customer,\n\nThank you for bringing this matter to the attention of Customer Support.\n\n");
                sb.append(stripGreeting(currentDraft));
                sb.append("\n\nYours sincerely,\nCustomer Support Operations");
            }
        }

        if (customInstructions != null && !customInstructions.isBlank()) {
            sb.append("\n\n[Note: ").append(customInstructions).append("]");
        }

        return sb.toString();
    }

    private String stripGreeting(String text) {
        if (text == null) return "";
        return text.replaceFirst("(?i)^hello[^\\n]*\\n*", "").trim();
    }
}
