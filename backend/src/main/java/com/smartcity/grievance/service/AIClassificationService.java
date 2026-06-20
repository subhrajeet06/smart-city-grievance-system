package com.smartcity.grievance.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcity.grievance.dto.ai.AiClassificationResult;
import com.smartcity.grievance.entity.AiCategory;
import com.smartcity.grievance.entity.Priority;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;

/**
 * Calls Gemini 1.5 Flash to classify a complaint description into
 * category, priority, keywords, and sentiment.
 *
 * Falls back gracefully to MEDIUM/OTHER if the API key is not configured
 * or if Gemini is unreachable, so the rest of the submission flow
 * always succeeds.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIClassificationService {

    @Value("${app.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${app.gemini.api-url}")
    private String geminiApiUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private static final String SYSTEM_PROMPT = """
            You are an AI classifier for a Smart City civic grievance platform.
            Analyze the complaint text and return ONLY a valid JSON object — no markdown, no explanation.

            JSON schema:
            {
              "category": "<one of: ROADS_AND_INFRASTRUCTURE | SANITATION | WATER_SUPPLY | STREET_LIGHTING | TRAFFIC_MANAGEMENT | DRAINAGE_AND_SEWERAGE | PUBLIC_SAFETY | OTHER>",
              "priority": "<one of: LOW | MEDIUM | HIGH | CRITICAL>",
              "confidence": <integer 0-100>,
              "keywords": ["keyword1", "keyword2", "keyword3"],
              "sentiment": "<one of: NEUTRAL | NEGATIVE | URGENT>"
            }

            Priority guidelines:
            - CRITICAL: immediate danger to life/property (gas leak, collapsed road, flooding)
            - HIGH: significant disruption affecting many people (major pothole, no water supply)
            - MEDIUM: moderate inconvenience (broken streetlight, uncollected garbage)
            - LOW: minor nuisance (cracked pavement, faded road markings)

            Category guidelines:
            - ROADS_AND_INFRASTRUCTURE: potholes, road damage, broken pavements, construction
            - SANITATION: garbage, waste, littering, dirty public spaces
            - WATER_SUPPLY: water leakage, no water, contaminated water
            - STREET_LIGHTING: broken streetlights, dark areas
            - TRAFFIC_MANAGEMENT: signal issues, traffic jams, illegal parking
            - DRAINAGE_AND_SEWERAGE: blocked drains, sewage overflow, waterlogging
            - PUBLIC_SAFETY: broken fences, unsafe structures, crime hotspots
            """;

    public AiClassificationResult classify(String title, String description) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            log.warn("Gemini API key not configured — using fallback classification");
            return fallbackResult("Gemini API key not configured");
        }

        try {
            String prompt = "Complaint Title: " + title + "\nComplaint Description: " + description;

            // Build Gemini REST request body
            String requestBody = objectMapper.writeValueAsString(
                java.util.Map.of(
                    "system_instruction", java.util.Map.of(
                        "parts", List.of(java.util.Map.of("text", SYSTEM_PROMPT))
                    ),
                    "contents", List.of(
                        java.util.Map.of(
                            "parts", List.of(java.util.Map.of("text", prompt))
                        )
                    ),
                    "generationConfig", java.util.Map.of(
                        "temperature", 0.1,
                        "maxOutputTokens", 300
                    )
                )
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(geminiApiUrl + "?key=" + geminiApiKey))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(Duration.ofSeconds(15))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.error("Gemini API returned status {}: {}", response.statusCode(), response.body());
                return fallbackResult("Gemini API error: " + response.statusCode());
            }

            return parseGeminiResponse(response.body());

        } catch (Exception e) {
            log.error("AI classification failed: {}", e.getMessage(), e);
            return fallbackResult("Classification error: " + e.getMessage());
        }
    }

    private AiClassificationResult parseGeminiResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            String text = root.path("candidates").get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

            // Strip possible markdown fences if model slips up
            text = text.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

            JsonNode result = objectMapper.readTree(text);

            AiCategory category = parseCategory(result.path("category").asText("OTHER"));
            Priority priority = parsePriority(result.path("priority").asText("MEDIUM"));
            int confidence = Math.min(100, Math.max(0, result.path("confidence").asInt(70)));

            List<String> keywords = java.util.stream.StreamSupport
                    .stream(result.path("keywords").spliterator(), false)
                    .map(JsonNode::asText)
                    .collect(java.util.stream.Collectors.toList());

            String sentiment = result.path("sentiment").asText("NEUTRAL");

            return AiClassificationResult.builder()
                    .category(category)
                    .priority(priority)
                    .confidence(BigDecimal.valueOf(confidence))
                    .keywords(keywords)
                    .sentiment(sentiment)
                    .classificationSuccessful(true)
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse Gemini response: {}", e.getMessage());
            return fallbackResult("Failed to parse AI response");
        }
    }

    private AiCategory parseCategory(String raw) {
        try {
            return AiCategory.valueOf(raw.toUpperCase().replace(" ", "_").replace("&", "AND"));
        } catch (IllegalArgumentException e) {
            return AiCategory.OTHER;
        }
    }

    private Priority parsePriority(String raw) {
        try {
            return Priority.valueOf(raw.toUpperCase());
        } catch (IllegalArgumentException e) {
            return Priority.MEDIUM;
        }
    }

    private AiClassificationResult fallbackResult(String reason) {
        return AiClassificationResult.builder()
                .category(AiCategory.OTHER)
                .priority(Priority.MEDIUM)
                .confidence(BigDecimal.valueOf(0))
                .keywords(List.of())
                .sentiment("NEUTRAL")
                .classificationSuccessful(false)
                .errorMessage(reason)
                .build();
    }
}
