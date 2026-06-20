package com.smartcity.grievance.controller;

import com.smartcity.grievance.dto.auth.OfficerResponse;
import com.smartcity.grievance.dto.complaint.AssignComplaintRequest;
import com.smartcity.grievance.dto.complaint.ComplaintResponse;
import com.smartcity.grievance.service.ComplaintService;
import com.smartcity.grievance.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ComplaintService complaintService;
    private final UserService userService;

    /** Manually assign or reassign a complaint (override AI routing) */
    @PutMapping("/assign-complaint")
    public ResponseEntity<ComplaintResponse> assignComplaint(@Valid @RequestBody AssignComplaintRequest request) {
        return ResponseEntity.ok(complaintService.assignComplaint(request));
    }

    /** Alias: POST /api/admin/reassign for the new spec */
    @PostMapping("/reassign")
    public ResponseEntity<ComplaintResponse> reassignComplaint(@Valid @RequestBody AssignComplaintRequest request) {
        return ResponseEntity.ok(complaintService.assignComplaint(request));
    }

    @GetMapping("/officers")
    public ResponseEntity<List<OfficerResponse>> getOfficers(@RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(userService.getAllOfficers(departmentId));
    }

    @PostMapping("/officers")
    public ResponseEntity<OfficerResponse> createOfficer(
            @Valid @RequestBody com.smartcity.grievance.dto.auth.CreateOfficerRequest request) {
        return ResponseEntity.ok(userService.createOfficer(request));
    }

    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Long>> getStatistics() {
        return ResponseEntity.ok(complaintService.getStatistics());
    }
}
