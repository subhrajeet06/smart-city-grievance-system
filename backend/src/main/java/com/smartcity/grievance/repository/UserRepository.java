package com.smartcity.grievance.repository;

import com.smartcity.grievance.entity.Role;
import com.smartcity.grievance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(Role role);
    List<User> findByRoleAndDepartmentId(Role role, Long departmentId);

    @Query("SELECT COUNT(c) FROM Complaint c WHERE " +
           "c.assignedOfficer.id = :officerId AND " +
           "c.status NOT IN ('RESOLVED', 'CLOSED')")
    long countActiveComplaintsForOfficer(@Param("officerId") Long officerId);
}
