package com.smartcity.grievance.repository;

import com.smartcity.grievance.entity.EscalationHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EscalationHistoryRepository extends JpaRepository<EscalationHistory, Long> {
    List<EscalationHistory> findByComplaintIdOrderByEscalationTimeAsc(Long complaintId);
}
