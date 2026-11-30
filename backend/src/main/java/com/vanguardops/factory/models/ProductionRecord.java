package com.vanguardops.factory.models;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "production_records")
public class ProductionRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Batch code is required")
    @Size(max = 32)
    @Column(name = "batch_code", nullable = false, unique = true, length = 32)
    private String batchCode;

    @NotBlank(message = "Product SKU is required")
    @Size(max = 120)
    @Column(name = "product_sku", nullable = false, length = 120)
    private String productSku;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "machine_id", nullable = false)
    private Machine machine;

    @NotNull(message = "Production date is required")
    @Column(name = "production_date", nullable = false)
    private LocalDate productionDate;

    @NotNull(message = "Target production is required")
    @Min(value = 1, message = "Target production must be at least 1")
    @Column(name = "target_production", nullable = false)
    private Integer targetProduction;

    @NotNull(message = "Actual production is required")
    @Min(value = 0, message = "Actual production cannot be negative")
    @Column(name = "actual_production", nullable = false)
    private Integer actualProduction;

    @Min(0)
    @Column(name = "scrap_count", nullable = false)
    private Integer scrapCount = 0;

    @Size(max = 255)
    @Column(length = 255)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
        if (this.scrapCount == null) {
            this.scrapCount = 0;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    @Transient
    public double getCompletionPercentage() {
        if (targetProduction == null || targetProduction <= 0 || actualProduction == null) {
            return 0.0;
        }
        return Math.round(((actualProduction * 100.0) / targetProduction) * 10.0) / 10.0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getBatchCode() { return batchCode; }
    public void setBatchCode(String batchCode) { this.batchCode = batchCode; }

    public String getProductSku() { return productSku; }
    public void setProductSku(String productSku) { this.productSku = productSku; }

    public Machine getMachine() { return machine; }
    public void setMachine(Machine machine) { this.machine = machine; }

    public LocalDate getProductionDate() { return productionDate; }
    public void setProductionDate(LocalDate productionDate) { this.productionDate = productionDate; }

    public Integer getTargetProduction() { return targetProduction; }
    public void setTargetProduction(Integer targetProduction) { this.targetProduction = targetProduction; }

    public Integer getActualProduction() { return actualProduction; }
    public void setActualProduction(Integer actualProduction) { this.actualProduction = actualProduction; }

    public Integer getScrapCount() { return scrapCount; }
    public void setScrapCount(Integer scrapCount) { this.scrapCount = scrapCount; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
