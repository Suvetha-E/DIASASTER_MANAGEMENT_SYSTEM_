package com.disaster.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "reports")
public class Report {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type;         // e.g., Flood, Fire
    private String severity;     // e.g., Low, Medium, High
    private String locationType; // e.g., Residential, Hospital
    private String locationName; // e.g., Chennai, India
    
    @Column(columnDefinition = "TEXT")
    private String narrative;    // The detailed passage from the user
    
    private String status;       // PENDING, ACCEPTED, RESOLVED
    private String photoUrl;     // Path for the uploaded photo

    // --- CONSTRUCTOR ---
    public Report() {}

    // --- GETTERS AND SETTERS ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getSeverity() { return severity; }
    public void setSeverity(String severity) { this.severity = severity; }

    public String getLocationType() { return locationType; }
    public void setLocationType(String locationType) { this.locationType = locationType; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }

    public String getNarrative() { return narrative; }
    public void setNarrative(String narrative) { this.narrative = narrative; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }
}