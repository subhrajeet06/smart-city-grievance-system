package com.smartcity.grievance.service;

import com.smartcity.grievance.entity.Complaint;
import com.smartcity.grievance.entity.Notification;
import com.smartcity.grievance.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final JavaMailSender mailSender;

    @Value("${app.notification.enabled:false}")
    private boolean notificationsEnabled;

    @Value("${app.notification.from-email:noreply@smartcity.gov}")
    private String fromEmail;

    @Async
    public void notifyComplaintSubmitted(Complaint complaint) {
        String subject = "Complaint Submitted: " + complaint.getComplaintCode();
        String body = String.format(
            "Dear %s,\n\nYour complaint has been received and is being processed.\n\n" +
            "Complaint ID: %s\nTitle: %s\nPriority: %s\n\nWe will keep you updated on the progress.\n\n" +
            "Smart City Grievance Portal",
            complaint.getUser().getName(),
            complaint.getComplaintCode(),
            complaint.getTitle(),
            complaint.getPriority()
        );
        sendAndRecord(complaint, complaint.getUser().getEmail(), "COMPLAINT_SUBMITTED", subject, body);
    }

    @Async
    public void notifyStatusChanged(Complaint complaint, String oldStatus, String newStatus) {
        String subject = "Status Update: " + complaint.getComplaintCode();
        String body = String.format(
            "Dear %s,\n\nYour complaint status has been updated.\n\n" +
            "Complaint ID: %s\nTitle: %s\nStatus: %s → %s\n\n" +
            "Smart City Grievance Portal",
            complaint.getUser().getName(),
            complaint.getComplaintCode(),
            complaint.getTitle(),
            oldStatus, newStatus
        );
        sendAndRecord(complaint, complaint.getUser().getEmail(), "STATUS_CHANGED", subject, body);
    }

    @Async
    public void notifyComplaintResolved(Complaint complaint) {
        String subject = "Complaint Resolved: " + complaint.getComplaintCode();
        String body = String.format(
            "Dear %s,\n\nWe are pleased to inform you that your complaint has been resolved.\n\n" +
            "Complaint ID: %s\nTitle: %s\nResolution: %s\n\n" +
            "If the issue persists, please submit a new complaint.\n\nSmart City Grievance Portal",
            complaint.getUser().getName(),
            complaint.getComplaintCode(),
            complaint.getTitle(),
            complaint.getResolutionRemark() != null ? complaint.getResolutionRemark() : "Issue addressed"
        );
        sendAndRecord(complaint, complaint.getUser().getEmail(), "COMPLAINT_RESOLVED", subject, body);
    }

    @Async
    public void notifyEscalation(Complaint complaint, int escalationLevel, String escalatedTo) {
        String levelLabel = switch (escalationLevel) {
            case 1 -> "Senior Officer";
            case 2 -> "Department Head";
            case 3 -> "Municipal Commissioner";
            default -> "Authority";
        };

        // Notify the citizen
        String citizenSubject = "Complaint Escalated: " + complaint.getComplaintCode();
        String citizenBody = String.format(
            "Dear %s,\n\nYour complaint has been escalated to the %s due to SLA breach.\n\n" +
            "Complaint ID: %s\nTitle: %s\n\nWe apologize for the delay and will resolve this urgently.\n\nSmart City Grievance Portal",
            complaint.getUser().getName(), levelLabel,
            complaint.getComplaintCode(), complaint.getTitle()
        );
        sendAndRecord(complaint, complaint.getUser().getEmail(), "ESCALATION", citizenSubject, citizenBody);

        // Notify the escalated authority
        String authoritySubject = "[ESCALATED] Complaint Requires Attention: " + complaint.getComplaintCode();
        String authorityBody = String.format(
            "A complaint has been escalated to Level %d.\n\n" +
            "Complaint ID: %s\nTitle: %s\nPriority: %s\nCitizen: %s\nDepartment: %s\n\n" +
            "SLA has been breached. Immediate action required.",
            escalationLevel,
            complaint.getComplaintCode(), complaint.getTitle(),
            complaint.getPriority(),
            complaint.getUser().getName(),
            complaint.getDepartment() != null ? complaint.getDepartment().getName() : "Unassigned"
        );
        sendAndRecord(complaint, escalatedTo, "ESCALATION_AUTHORITY", authoritySubject, authorityBody);
    }

    private void sendAndRecord(Complaint complaint, String recipient, String type, String subject, String body) {
        // Always record in DB
        notificationRepository.save(Notification.builder()
                .complaint(complaint)
                .recipient(recipient)
                .notificationType(type)
                .message(subject + "\n\n" + body)
                .channel("EMAIL")
                .build());

        if (!notificationsEnabled) {
            log.info("[NOTIFICATION-DISABLED] To: {} | Type: {} | Subject: {}", recipient, type, subject);
            return;
        }

        try {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(fromEmail);
            mail.setTo(recipient);
            mail.setSubject(subject);
            mail.setText(body);
            mailSender.send(mail);
            log.info("Email sent to {} for {}", recipient, type);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", recipient, e.getMessage());
        }
    }
}
