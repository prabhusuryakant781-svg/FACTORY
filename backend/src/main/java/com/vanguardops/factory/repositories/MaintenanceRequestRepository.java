package com.vanguardops.factory.repositories;

import com.vanguardops.factory.models.MaintenanceRequest;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {
    boolean existsByRequestCodeIgnoreCase(String requestCode);
    List<MaintenanceRequest> findAllByOrderByRequestedDateDescIdDesc();
    List<MaintenanceRequest> findByMachineIdAndStatusNotIgnoreCase(Long machineId, String status);
    long countByStatusNotIgnoreCase(String status);
    long countByMachineId(Long machineId);
}
