package com.vanguardops.factory.services;

import com.vanguardops.factory.dto.ProductionRequest;
import com.vanguardops.factory.exception.ApiException;
import com.vanguardops.factory.models.Machine;
import com.vanguardops.factory.models.ProductionRecord;
import com.vanguardops.factory.repositories.MachineRepository;
import com.vanguardops.factory.repositories.ProductionRecordRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductionService {

    private final ProductionRecordRepository productionRecordRepository;
    private final MachineRepository machineRepository;

    public ProductionService(
            ProductionRecordRepository productionRecordRepository,
            MachineRepository machineRepository) {
        this.productionRecordRepository = productionRecordRepository;
        this.machineRepository = machineRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductionRecord> findAll() {
        return productionRecordRepository.findAllByOrderByProductionDateDescIdDesc();
    }

    public ProductionRecord create(ProductionRequest request) {
        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Selected machine not found (id=" + request.getMachineId() + ")."));

        String batchCode = request.getBatchCode();
        if (batchCode == null || batchCode.isBlank()) {
            batchCode = generateNextBatchCode();
        } else {
            batchCode = batchCode.trim().toUpperCase();
            if (productionRecordRepository.existsByBatchCodeIgnoreCase(batchCode)) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Batch code '" + batchCode + "' already exists.");
            }
        }

        ProductionRecord record = new ProductionRecord();
        record.setBatchCode(batchCode);
        record.setProductSku(request.getProductSku().trim());
        record.setMachine(machine);
        record.setProductionDate(request.getProductionDate());
        record.setTargetProduction(request.getTargetProduction());
        record.setActualProduction(request.getActualProduction());
        record.setScrapCount(request.getScrapCount() == null ? 0 : request.getScrapCount());
        record.setNotes(request.getNotes() == null ? null : request.getNotes().trim());
        return productionRecordRepository.save(record);
    }

    private String generateNextBatchCode() {
        long seq = 887 + productionRecordRepository.count();
        String candidate = "BCH-" + seq;
        while (productionRecordRepository.existsByBatchCodeIgnoreCase(candidate)) {
            seq++;
            candidate = "BCH-" + seq;
        }
        return candidate;
    }
}
