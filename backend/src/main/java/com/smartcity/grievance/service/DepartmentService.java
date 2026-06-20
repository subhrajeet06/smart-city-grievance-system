package com.smartcity.grievance.service;

import com.smartcity.grievance.dto.department.DepartmentRequest;
import com.smartcity.grievance.dto.department.DepartmentResponse;
import com.smartcity.grievance.entity.Department;
import com.smartcity.grievance.exception.DuplicateResourceException;
import com.smartcity.grievance.exception.ResourceNotFoundException;
import com.smartcity.grievance.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName()))
            throw new DuplicateResourceException("Department with this name already exists");

        Department dept = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .slaHours(request.getSlaHours() != null ? request.getSlaHours() : 72)
                .build();
        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department dept = findOrThrow(id);
        if (!dept.getName().equals(request.getName()) && departmentRepository.existsByName(request.getName()))
            throw new DuplicateResourceException("Department with this name already exists");

        dept.setName(request.getName());
        dept.setDescription(request.getDescription());
        if (request.getSlaHours() != null) dept.setSlaHours(request.getSlaHours());
        return toResponse(departmentRepository.save(dept));
    }

    @Transactional
    public void deleteDepartment(Long id) {
        departmentRepository.delete(findOrThrow(id));
    }

    private Department findOrThrow(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + id));
    }

    private DepartmentResponse toResponse(Department d) {
        return DepartmentResponse.builder()
                .id(d.getId()).name(d.getName())
                .description(d.getDescription()).slaHours(d.getSlaHours()).build();
    }
}
