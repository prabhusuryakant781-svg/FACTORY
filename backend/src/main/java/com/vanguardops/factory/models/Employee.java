package com.vanguardops.factory.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Employee ID is required")
    @Size(max = 32)
    @Column(name = "employee_code", nullable = false, unique = true, length = 32)
    private String employeeCode;

    @NotBlank(message = "Full name is required")
    @Size(max = 120)
    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @NotBlank(message = "Department is required")
    @Size(max = 80)
    @Column(nullable = false, length = 80)
    private String department;

    @NotBlank(message = "Designation is required")
    @Size(max = 80)
    @Column(nullable = false, length = 80)
    private String designation;

    @NotBlank(message = "Contact number is required")
    @Size(max = 32)
    @Column(name = "contact_number", nullable = false, length = 32)
    private String contactNumber;

    @NotBlank(message = "Shift is required")
    @Size(max = 40)
    @Column(nullable = false, length = 40)
    private String shift;

    @NotBlank(message = "Employment status is required")
    @Size(max = 32)
    @Column(name = "employment_status", nullable = false, length = 32)
    private String employmentStatus = "Active";

    @Column(name = "present_today", nullable = false)
    private Boolean presentToday = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.employmentStatus == null || this.employmentStatus.isBlank()) {
            this.employmentStatus = "Active";
        }
        if (this.presentToday == null) {
            this.presentToday = "Active".equalsIgnoreCase(this.employmentStatus);
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public String getShift() { return shift; }
    public void setShift(String shift) { this.shift = shift; }

    public String getEmploymentStatus() { return employmentStatus; }
    public void setEmploymentStatus(String employmentStatus) { this.employmentStatus = employmentStatus; }

    public Boolean getPresentToday() { return presentToday; }
    public void setPresentToday(Boolean presentToday) { this.presentToday = presentToday; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
