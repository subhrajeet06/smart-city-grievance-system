package com.smartcity.grievance.repository;

import com.smartcity.grievance.entity.Complaint;
import com.smartcity.grievance.entity.ComplaintStatus;
import com.smartcity.grievance.entity.Priority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByUserId(Long userId);
    List<Complaint> findByAssignedOfficerId(Long officerId);
    List<Complaint> findByDepartmentId(Long departmentId);
    List<Complaint> findByStatus(ComplaintStatus status);
    Optional<Complaint> findByComplaintCode(String complaintCode);

    long countByStatus(ComplaintStatus status);
    long countByPriority(Priority priority);

    @Query("SELECT COUNT(c) FROM Complaint c")
    long countAll();

    // For admin filtering
    @Query("SELECT c FROM Complaint c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:priority IS NULL OR c.priority = :priority) AND " +
           "(:category IS NULL OR c.category = :category) AND " +
           "(:departmentId IS NULL OR c.department.id = :departmentId)")
    List<Complaint> filterComplaints(@Param("status") ComplaintStatus status,
                                     @Param("priority") Priority priority,
                                     @Param("category") String category,
                                     @Param("departmentId") Long departmentId);

    // Escalation engine: find overdue complaints that haven't been escalated enough
    @Query("SELECT c FROM Complaint c WHERE " +
           "c.status NOT IN ('RESOLVED', 'CLOSED') AND " +
           "c.slaDeadline IS NOT NULL AND " +
           "c.slaDeadline < :now AND " +
           "c.escalationLevel < 3")
    List<Complaint> findOverdueForEscalation(@Param("now") LocalDateTime now);

    // Analytics: complaints grouped by month
    @Query("SELECT FUNCTION('DATE_TRUNC', 'month', c.createdAt), COUNT(c) " +
           "FROM Complaint c " +
           "WHERE c.createdAt >= :from " +
           "GROUP BY FUNCTION('DATE_TRUNC', 'month', c.createdAt) " +
           "ORDER BY FUNCTION('DATE_TRUNC', 'month', c.createdAt)")
    List<Object[]> countByMonth(@Param("from") LocalDateTime from);

    // Analytics: complaints by ai_category
    @Query("SELECT c.aiCategory, COUNT(c) FROM Complaint c WHERE c.aiCategory IS NOT NULL GROUP BY c.aiCategory")
    List<Object[]> countByAiCategory();

    // Analytics: complaints by ward
    @Query("SELECT c.ward, COUNT(c) FROM Complaint c WHERE c.ward IS NOT NULL AND c.ward != '' GROUP BY c.ward ORDER BY COUNT(c) DESC")
    List<Object[]> countByWard();

    // Analytics: avg resolution time
    @Query(value = "SELECT AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600) " +
           "FROM complaints WHERE status IN ('RESOLVED', 'CLOSED')", nativeQuery = true)
    Double avgResolutionHours();

    // Department performance
    @Query("SELECT c.department.name, " +
           "COUNT(c), " +
           "SUM(CASE WHEN c.status IN ('RESOLVED','CLOSED') THEN 1 ELSE 0 END) " +
           "FROM Complaint c WHERE c.department IS NOT NULL GROUP BY c.department.name")
    List<Object[]> departmentPerformance();
}
