package com.vanguardops.factory.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "safety_incidents")
public class SafetyIncident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Incident code is required")
    @Size(max = 32)
    @Column(name = "incident_code", nullable = false, unique = true, length = 32)
    private String incidentCode;

    @NotBlank(message = "Incident title is required")
    @Size(max = 160)
    @Column(nullable = false, length = 160)
    private String title;

    @NotBlank(message = "Incident description is required")
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @NotBlank(message = "Location is required")
    @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String location;

    @NotBlank(message = "Priority is required")
    @Size(max = 24)
    @Column(nullable = false, length = 24)
    private String priority = "Medium";

    @NotBlank(message = "Status is required")
    @Size(max = 24)
    @Column(nullable = false, length = 24)
    private String status = "Open";

    @NotNull(message = "Incident date is required")
    @Column(name = "incident_date", nullable = false)
    private LocalDate incidentDate;

    @NotBlank(message = "Reporter name is required")
    @Size(max = 120)
    @Column(name = "reported_by", nullable = false, length = 120)
    private String reportedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.priority == null || this.priority.isBlank()) {
            this.priority = "Medium";
        }
        if (this.status == null || this.status.isBlank()) {
            this.status = "Open";
        }
        if (this.incidentDate == null) {
            this.incidentDate = LocalDate.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getIncidentCode() { return incidentCode; }
    public void setIncidentCode(String incidentCode) { this.incidentCode = incidentCode; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getIncidentDate() { return incidentDate; }
    public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }

    public String getReportedBy() { return reportedBy; }
    public void setReportedBy(String reportedBy) { this.reportedBy = reportedBy; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
