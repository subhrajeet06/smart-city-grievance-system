package com.smartcity.grievance.entity;

public enum AiCategory {
    ROADS_AND_INFRASTRUCTURE("Roads & Infrastructure"),
    SANITATION("Sanitation"),
    WATER_SUPPLY("Water Supply"),
    STREET_LIGHTING("Street Lighting"),
    TRAFFIC_MANAGEMENT("Traffic Management"),
    DRAINAGE_AND_SEWERAGE("Drainage & Sewerage"),
    PUBLIC_SAFETY("Public Safety"),
    OTHER("Other");

    private final String displayName;

    AiCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    /** Department name that this AI category maps to */
    public String getDepartmentName() {
        return switch (this) {
            case ROADS_AND_INFRASTRUCTURE -> "Roads & Infrastructure";
            case SANITATION -> "Sanitation";
            case WATER_SUPPLY -> "Water Supply";
            case STREET_LIGHTING -> "Electricity";
            case TRAFFIC_MANAGEMENT -> "Traffic Management";
            case DRAINAGE_AND_SEWERAGE -> "Drainage & Sewerage";
            case PUBLIC_SAFETY -> "Public Safety";
            case OTHER -> "Roads & Infrastructure"; // fallback
        };
    }
}
