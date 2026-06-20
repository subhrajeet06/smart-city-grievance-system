package com.smartcity.grievance.controller;

import com.smartcity.grievance.dto.complaint.ComplaintResponse;
import com.smartcity.grievance.dto.complaint.UpdateStatusRequest;
import com.smartcity.grievance.service.ComplaintService;
import com.smartcity.grievance.util.SecurityUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/officer")
@RequiredArgsConstructor
public class OfficerController {

    private final ComplaintService complaintService;
    private final SecurityUtil securityUtil;

    @GetMapping("/assigned-complaints")
    public ResponseEntity<List<ComplaintResponse>> getAssignedComplaints(
            @RequestParam(required = false) com.smartcity.grievance.entity.ComplaintStatus status,
            @RequestParam(required = false) String category) {
        // getComplaints() is role-aware: for OFFICER it returns only complaints
        // assigned to the current user, with optional filters applied.
        return ResponseEntity.ok(complaintService.getComplaints(status, category, null, null));
    }

    @PutMapping("/update-status")
    public ResponseEntity<ComplaintResponse> updateStatus(
            @RequestParam Long complaintId,
            @Valid @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(complaintService.updateStatusByOfficer(complaintId, request));
    }
}
