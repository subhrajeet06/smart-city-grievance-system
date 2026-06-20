package com.smartcity.grievance.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OfficerResponse {
    private Long id;
    private String name;
    private String email;
    private Long departmentId;
    private String departmentName;
}
