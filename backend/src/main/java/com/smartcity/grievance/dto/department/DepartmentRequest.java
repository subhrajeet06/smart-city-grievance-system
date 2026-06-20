package com.smartcity.grievance.dto.department;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DepartmentRequest {

    @NotBlank(message = "Department name is required")
    private String name;

    private String description;

    @Min(value = 1, message = "SLA hours must be at least 1")
    private Integer slaHours = 72;
}
