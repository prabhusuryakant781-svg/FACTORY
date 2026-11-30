package com.vanguardops.factory.services;

import com.vanguardops.factory.exception.ApiException;
import com.vanguardops.factory.models.Machine;
import com.vanguardops.factory.repositories.MachineRepository;
import com.vanguardops.factory.repositories.MaintenanceRequestRepository;
import com.vanguardops.factory.repositories.ProductionRecordRepository;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MachineService {

    private static final Set<String> ALLOWED_STATUSES =
            Set.of("Running", "Idle", "Under Maintenance", "Fault");

    private final MachineRepository machineRepository;
    private final ProductionRecordRepository productionRecordRepository;
    private final MaintenanceRequestRepository maintenanceRequestRepository;

    public MachineService(
            MachineRepository machineRepository,
            ProductionRecordRepository productionRecordRepository,
            MaintenanceRequestRepository maintenanceRequestRepository) {
        this.machineRepository = machineRepository;
        this.productionRecordRepository = productionRecordRepository;
        this.maintenanceRequestRepository = maintenanceRequestRepository;
    }

    @Transactional(readOnly = true)
    public List<Machine> findAll(String status) {
        String filter = status == null ? "all" : status.trim();
        return machineRepository.findAllByOrderByIdDesc().stream()
                .filter(m -> "all".equalsIgnoreCase(filter) || filter.isEmpty()
                        || m.getCurrentStatus().equalsIgnoreCase(filter))
                .toList();
    }

    @Transactional(readOnly = true)
    public Machine findById(Long id) {
        return machineRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Machine not found with id " + id));
    }

    public Machine create(Machine payload) {
        String code = payload.getMachineCode().trim().toUpperCase();
        if (machineRepository.existsByMachineCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Machine ID '" + code + "' already exists. Please enter a unique Machine ID.");
        }
        payload.setId(null);
        payload.setMachineCode(code);
        payload.setMachineName(payload.getMachineName().trim());
        payload.setMachineType(payload.getMachineType().trim());
        payload.setDepartment(payload.getDepartment().trim());
        payload.setCurrentStatus(normalizeStatus(payload.getCurrentStatus()));
        if (payload.getLoggedHours() == null) {
            payload.setLoggedHours(0);
        }
        return machineRepository.save(payload);
    }

    public Machine update(Long id, Machine payload) {
        Machine existing = findById(id);
        String code = payload.getMachineCode().trim().toUpperCase();
        if (machineRepository.existsByMachineCodeIgnoreCaseAndIdNot(code, id)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Machine ID '" + code + "' is already assigned to another machine.");
        }

        existing.setMachineCode(code);
        existing.setMachineName(payload.getMachineName().trim());
        existing.setMachineType(payload.getMachineType().trim());
        existing.setDepartment(payload.getDepartment().trim());
        existing.setCurrentStatus(normalizeStatus(payload.getCurrentStatus()));
        existing.setLastMaintenanceDate(payload.getLastMaintenanceDate());
        if (payload.getLoggedHours() != null) {
            existing.setLoggedHours(payload.getLoggedHours());
        }
        return machineRepository.save(existing);
    }

    public void delete(Long id) {
        Machine existing = findById(id);
        if (productionRecordRepository.countByMachineId(id) > 0
                || maintenanceRequestRepository.countByMachineId(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Cannot delete machine '" + existing.getMachineCode()
                            + "' because it has linked production or maintenance history.");
        }
        machineRepository.delete(existing);
    }

    public String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "Running";
        }
        String trimmed = status.trim();
        for (String allowed : ALLOWED_STATUSES) {
            if (allowed.equalsIgnoreCase(trimmed)) {
                return allowed;
            }
        }
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid machine status '" + trimmed + "'. Allowed: Running, Idle, Under Maintenance, Fault.");
    }
}
