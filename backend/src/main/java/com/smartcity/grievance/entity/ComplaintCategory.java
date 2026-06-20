package com.smartcity.grievance.entity;

public enum ComplaintCategory {
    ROAD_DAMAGE("Road Damage"),
    GARBAGE("Garbage"),
    WATER_LEAKAGE("Water Leakage"),
    STREET_LIGHT_FAILURE("Street Light Failure"),
    TRAFFIC_ISSUE("Traffic Issue"),
    DRAINAGE_PROBLEM("Drainage Problem"),
    OTHER("Other");

    private final String displayName;

    ComplaintCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
