-- ============================================================
-- Smart City Grievance & Civic Issue Resolution System
-- AI-Enhanced Schema (Phase 1 + AI Layer)
-- ============================================================

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(15) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('CITIZEN', 'OFFICER', 'ADMIN')),
    department_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    sla_hours INT NOT NULL DEFAULT 72,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

ALTER TABLE users
    ADD CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

CREATE TABLE complaints (
    id BIGSERIAL PRIMARY KEY,
    complaint_code VARCHAR(20) UNIQUE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    -- Citizen-provided (may be blank if AI detects)
    category VARCHAR(60),
    -- AI-generated fields
    ai_category VARCHAR(60),
    ai_confidence DECIMAL(5,2),
    ai_keywords TEXT,
    ai_sentiment VARCHAR(20),
    priority VARCHAR(10) NOT NULL DEFAULT 'MEDIUM'
        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    escalation_level INT NOT NULL DEFAULT 0,
    -- Location
    location VARCHAR(255),
    latitude DECIMAL(10,7),
    longitude DECIMAL(10,7),
    ward VARCHAR(100),
    -- Images
    image_url VARCHAR(500),
    resolution_image_url VARCHAR(500),
    resolution_remark TEXT,
    -- Workflow
    status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED'
        CHECK (status IN ('SUBMITTED','AI_CLASSIFIED','ASSIGNED','IN_PROGRESS','RESOLVED','CLOSED')),
    -- SLA
    sla_deadline TIMESTAMP,
    -- Relations
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id BIGINT NULL REFERENCES departments(id) ON DELETE SET NULL,
    assigned_officer_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
    -- Timestamps
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_complaints_user ON complaints(user_id);
CREATE INDEX idx_complaints_department ON complaints(department_id);
CREATE INDEX idx_complaints_officer ON complaints(assigned_officer_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_priority ON complaints(priority);
CREATE INDEX idx_complaints_sla ON complaints(sla_deadline);
CREATE INDEX idx_complaints_location ON complaints(latitude, longitude);
CREATE INDEX idx_complaints_ward ON complaints(ward);
CREATE INDEX idx_complaints_created ON complaints(created_at);

CREATE TABLE complaint_status_history (
    id BIGSERIAL PRIMARY KEY,
    complaint_id BIGINT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    remarks TEXT,
    updated_by BIGINT NOT NULL REFERENCES users(id),
    timestamp TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_history_complaint ON complaint_status_history(complaint_id);

CREATE TABLE escalation_history (
    id BIGSERIAL PRIMARY KEY,
    complaint_id BIGINT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    escalation_level INT NOT NULL,
    escalated_to VARCHAR(150) NOT NULL,
    reason TEXT,
    escalation_time TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_escalation_complaint ON escalation_history(complaint_id);

CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    complaint_id BIGINT REFERENCES complaints(id) ON DELETE CASCADE,
    recipient VARCHAR(150) NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    message TEXT,
    channel VARCHAR(20) NOT NULL DEFAULT 'EMAIL',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_complaint ON notifications(complaint_id);
CREATE INDEX idx_notifications_recipient ON notifications(recipient);

-- ============================================================
-- Seed Data
-- ============================================================

INSERT INTO departments (name, description, sla_hours) VALUES
('Roads & Infrastructure', 'Handles road damage, potholes, and infrastructure issues', 72),
('Sanitation', 'Handles garbage collection and waste management', 48),
('Water Supply', 'Handles water leakage and supply disruptions', 24),
('Electricity', 'Handles street light and electrical failures', 48),
('Traffic Management', 'Handles traffic signals and congestion issues', 72),
('Drainage & Sewerage', 'Handles drainage and sewage overflow issues', 24),
('Public Safety', 'Handles safety hazards and public security', 12);

-- NOTE: Register the admin via /api/auth/register then manually:
-- UPDATE users SET role='ADMIN' WHERE email='admin@smartcity.gov';
