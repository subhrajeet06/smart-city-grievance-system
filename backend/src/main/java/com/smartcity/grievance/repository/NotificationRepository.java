package com.smartcity.grievance.repository;

import com.smartcity.grievance.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientOrderBySentAtDesc(String recipient);
}
