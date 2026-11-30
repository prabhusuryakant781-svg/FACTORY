package com.vanguardops.factory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class ProductionRequest {
    private String batchCode;

    @NotBlank(message = "Product SKU is required")
    private String productSku;

    @NotNull(message = "Machine is required")
    private Long machineId;

    @NotNull(message = "Production date is required")
    private LocalDate productionDate;

    @NotNull(message = "Target production is required")
    @Min(value = 1, message = "Target production must be at least 1")
    private Integer targetProduction;

    @NotNull(message = "Actual production is required")
    @Min(value = 0, message = "Actual production cannot be negative")
    private Integer actualProduction;

    @Min(value = 0, message = "Scrap count cannot be negative")
    private Integer scrapCount = 0;

    private String notes;

    public String getBatchCode() { return batchCode; }
    public void setBatchCode(String batchCode) { this.batchCode = batchCode; }

    public String getProductSku() { return productSku; }
    public void setProductSku(String productSku) { this.productSku = productSku; }

    public Long getMachineId() { return machineId; }
    public void setMachineId(Long machineId) { this.machineId = machineId; }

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
}
