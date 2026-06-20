package com.smartcity.grievance.service;

import com.smartcity.grievance.entity.AiCategory;
import com.smartcity.grievance.entity.Department;
import com.smartcity.grievance.entity.Role;
import com.smartcity.grievance.entity.User;
import com.smartcity.grievance.repository.DepartmentRepository;
import com.smartcity.grievance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Automatically routes an AI-classified complaint to the correct department
 * and picks the least-loaded officer in that department.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentRoutingService {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;

    /**
     * Finds the department matching the AI category.
     * Returns empty if no match found (admin can assign manually).
     */
    public Optional<Department> routeToDepartment(AiCategory aiCategory) {
        if (aiCategory == null) return Optional.empty();
        String departmentName = aiCategory.getDepartmentName();
        Optional<Department> dept = departmentRepository.findByName(departmentName);
        if (dept.isEmpty()) {
            log.warn("No department found for AI category {} (mapped name: {})", aiCategory, departmentName);
        }
        return dept;
    }

    /**
     * Finds the best available officer in the given department.
     * Uses simple round-robin: picks officer with fewest active assigned complaints.
     * Returns empty if no officers are available.
     */
    public Optional<User> assignOfficer(Department department) {
        List<User> officers = userRepository.findByRoleAndDepartmentId(Role.OFFICER, department.getId());
        if (officers.isEmpty()) {
            log.warn("No officers available in department: {}", department.getName());
            return Optional.empty();
        }

        // Pick the officer with fewest non-resolved complaints
        return officers.stream()
                .min((a, b) -> {
                    long countA = userRepository.countActiveComplaintsForOfficer(a.getId());
                    long countB = userRepository.countActiveComplaintsForOfficer(b.getId());
                    return Long.compare(countA, countB);
                });
    }
}
