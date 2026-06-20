package com.smartcity.grievance.dto.complaint;

import com.smartcity.grievance.entity.ComplaintStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateStatusRequest {

    @NotNull(message = "Status is required")
    private ComplaintStatus status;

    private String remarks;

    /** Required when status = RESOLVED */
    private String resolutionImageUrl;
}
