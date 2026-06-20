package com.smartcity.grievance.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "escalation_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EscalationHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @Column(name = "escalation_level", nullable = false)
    private Integer escalationLevel;

    @Column(name = "escalated_to", nullable = false, length = 150)
    private String escalatedTo;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "escalation_time", nullable = false)
    private LocalDateTime escalationTime;

    @PrePersist
    protected void onCreate() {
        this.escalationTime = LocalDateTime.now();
    }
}
