package com.smartcity.grievance.dto.ai;

import com.smartcity.grievance.entity.AiCategory;
import com.smartcity.grievance.entity.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AiClassificationResult {
    private AiCategory category;
    private BigDecimal confidence;
    private Priority priority;
    private List<String> keywords;
    private String sentiment;  // POSITIVE, NEUTRAL, NEGATIVE, URGENT
    private boolean classificationSuccessful;
    private String errorMessage;
}
