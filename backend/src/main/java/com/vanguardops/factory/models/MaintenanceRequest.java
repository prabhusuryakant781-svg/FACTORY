package com.vanguardops.factory.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "maintenance_requests")
public class MaintenanceRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Request code is required")
    @Size(max = 32)
    @Column(name = "request_code", nullable = false, unique = true, length = 32)
    private String requestCode;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "machine_id", nullable = false)
    private Machine machine;

    @NotBlank(message = "Issue description is required")
    @Size(max = 500)
    @Column(name = "issue_description", nullable = false, length = 500)
    private String issueDescription;

    @NotBlank(message = "Assigned technician is required")
    @Size(max = 120)
    @Column(name = "assigned_technician", nullable = false, length = 120)
    private String assignedTechnician;

    @NotBlank(message = "Priority is required")
    @Size(max = 32)
    @Column(nullable = false, length = 32)
    private String priority = "Medium";

    @NotBlank(message = "Status is required")
    @Size(max = 32)
    @Column(nullable = false, length = 32)
    private String status = "Pending";

    @Column(name = "requested_date", nullable = false)
    private LocalDate requestedDate;

    @Column(name = "completed_date")
    private LocalDate completedDate;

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
            this.status = "Pending";
        }
        if (this.requestedDate == null) {
            this.requestedDate = LocalDate.now();
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRequestCode() { return requestCode; }
    public void setRequestCode(String requestCode) { this.requestCode = requestCode; }

    public Machine getMachine() { return machine; }
    public void setMachine(Machine machine) { this.machine = machine; }

    public String getIssueDescription() { return issueDescription; }
    public void setIssueDescription(String issueDescription) { this.issueDescription = issueDescription; }

    public String getAssignedTechnician() { return assignedTechnician; }
    public void setAssignedTechnician(String assignedTechnician) { this.assignedTechnician = assignedTechnician; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDate getRequestedDate() { return requestedDate; }
    public void setRequestedDate(LocalDate requestedDate) { this.requestedDate = requestedDate; }

    public LocalDate getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDate completedDate) { this.completedDate = completedDate; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
