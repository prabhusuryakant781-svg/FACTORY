package com.vanguardops.factory.repositories;

import com.vanguardops.factory.models.ProductionRecord;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductionRecordRepository extends JpaRepository<ProductionRecord, Long> {
    boolean existsByBatchCodeIgnoreCase(String batchCode);
    List<ProductionRecord> findAllByOrderByProductionDateDescIdDesc();
    List<ProductionRecord> findByProductionDate(LocalDate productionDate);
    List<ProductionRecord> findByProductionDateBetweenOrderByProductionDateAsc(LocalDate start, LocalDate end);
    long countByMachineId(Long machineId);
}
