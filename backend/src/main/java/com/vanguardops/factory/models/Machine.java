package com.vanguardops.factory.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "machines")
public class Machine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Machine ID is required")
    @Size(max = 32)
    @Column(name = "machine_code", nullable = false, unique = true, length = 32)
    private String machineCode;

    @NotBlank(message = "Machine name is required")
    @Size(max = 120)
    @Column(name = "machine_name", nullable = false, length = 120)
    private String machineName;

    @NotBlank(message = "Machine type is required")
    @Size(max = 80)
    @Column(name = "machine_type", nullable = false, length = 80)
    private String machineType;

    @NotBlank(message = "Department is required")
    @Size(max = 80)
    @Column(nullable = false, length = 80)
    private String department;

    @NotBlank(message = "Current status is required")
    @Size(max = 32)
    @Column(name = "current_status", nullable = false, length = 32)
    private String currentStatus = "Running";

    @Column(name = "last_maintenance_date")
    private LocalDate lastMaintenanceDate;

    @Min(0)
    @Column(name = "logged_hours", nullable = false)
    private Integer loggedHours = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.currentStatus == null || this.currentStatus.isBlank()) {
            this.currentStatus = "Running";
        }
        if (this.loggedHours == null) {
            this.loggedHours = 0;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getMachineCode() { return machineCode; }
    public void setMachineCode(String machineCode) { this.machineCode = machineCode; }

    public String getMachineName() { return machineName; }
    public void setMachineName(String machineName) { this.machineName = machineName; }

    public String getMachineType() { return machineType; }
    public void setMachineType(String machineType) { this.machineType = machineType; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getCurrentStatus() { return currentStatus; }
    public void setCurrentStatus(String currentStatus) { this.currentStatus = currentStatus; }

    public LocalDate getLastMaintenanceDate() { return lastMaintenanceDate; }
    public void setLastMaintenanceDate(LocalDate lastMaintenanceDate) { this.lastMaintenanceDate = lastMaintenanceDate; }

    public Integer getLoggedHours() { return loggedHours; }
    public void setLoggedHours(Integer loggedHours) { this.loggedHours = loggedHours; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
