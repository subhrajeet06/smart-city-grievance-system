package com.smartcity.grievance.entity;

public enum Priority {
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL;

    public int getSlaHours() {
        return switch (this) {
            case LOW -> 168;      // 7 days
            case MEDIUM -> 72;    // 3 days
            case HIGH -> 24;
            case CRITICAL -> 6;
        };
    }
}
