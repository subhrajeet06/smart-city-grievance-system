package com.smartcity.grievance.service;

import com.smartcity.grievance.dto.auth.CreateOfficerRequest;
import com.smartcity.grievance.dto.auth.OfficerResponse;
import com.smartcity.grievance.entity.Department;
import com.smartcity.grievance.entity.Role;
import com.smartcity.grievance.entity.User;
import com.smartcity.grievance.exception.DuplicateResourceException;
import com.smartcity.grievance.exception.ResourceNotFoundException;
import com.smartcity.grievance.repository.DepartmentRepository;
import com.smartcity.grievance.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<OfficerResponse> getAllOfficers(Long departmentId) {
        List<User> officers = departmentId != null
                ? userRepository.findByRoleAndDepartmentId(Role.OFFICER, departmentId)
                : userRepository.findByRole(Role.OFFICER);

        return officers.stream()
                .map(this::toOfficerResponse)
                .collect(Collectors.toList());
    }

    /**
     * Admin-only: create a new Officer account assigned to a department.
     */
    @Transactional
    public OfficerResponse createOfficer(CreateOfficerRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email is already registered");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.getDepartmentId()));

        User officer = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.OFFICER)
                .department(department)
                .build();

        User saved = userRepository.save(officer);
        return toOfficerResponse(saved);
    }

    private OfficerResponse toOfficerResponse(User u) {
        return OfficerResponse.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .departmentId(u.getDepartment() != null ? u.getDepartment().getId() : null)
                .departmentName(u.getDepartment() != null ? u.getDepartment().getName() : null)
                .build();
    }
}

