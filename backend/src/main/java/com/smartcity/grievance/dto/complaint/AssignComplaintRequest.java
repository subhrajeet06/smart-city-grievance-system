package com.smartcity.grievance.dto.complaint;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignComplaintRequest {

    @NotNull(message = "Complaint ID is required")
    private Long complaintId;

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    @NotNull(message = "Officer ID is required")
    private Long officerId;
}
