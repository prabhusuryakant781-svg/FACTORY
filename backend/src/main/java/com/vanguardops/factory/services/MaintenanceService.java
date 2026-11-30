package com.vanguardops.factory.services;

import com.vanguardops.factory.dto.MaintenanceCreateRequest;
import com.vanguardops.factory.dto.MaintenanceUpdateRequest;
import com.vanguardops.factory.exception.ApiException;
import com.vanguardops.factory.models.Machine;
import com.vanguardops.factory.models.MaintenanceRequest;
import com.vanguardops.factory.repositories.MachineRepository;
import com.vanguardops.factory.repositories.MaintenanceRequestRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MaintenanceService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("Pending", "In Progress", "Completed");
    private static final Set<String> ALLOWED_PRIORITIES = Set.of("Low", "Medium", "High");

    private final MaintenanceRequestRepository maintenanceRepository;
    private final MachineRepository machineRepository;

    public MaintenanceService(
            MaintenanceRequestRepository maintenanceRepository,
            MachineRepository machineRepository) {
        this.maintenanceRepository = maintenanceRepository;
        this.machineRepository = machineRepository;
    }

    @Transactional(readOnly = true)
    public List<MaintenanceRequest> findAll() {
        return maintenanceRepository.findAllByOrderByRequestedDateDescIdDesc();
    }

    public MaintenanceRequest create(MaintenanceCreateRequest request) {
        Machine machine = machineRepository.findById(request.getMachineId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Machine not found with id " + request.getMachineId()));

        String code = request.getRequestCode();
        if (code == null || code.isBlank()) {
            code = generateNextRequestCode();
        } else {
            code = code.trim().toUpperCase();
            if (maintenanceRepository.existsByRequestCodeIgnoreCase(code)) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Maintenance request code '" + code + "' already exists.");
            }
        }

        String status = normalizeStatus(request.getStatus());
        MaintenanceRequest entity = new MaintenanceRequest();
        entity.setRequestCode(code);
        entity.setMachine(machine);
        entity.setIssueDescription(request.getIssueDescription().trim());
        entity.setAssignedTechnician(request.getAssignedTechnician().trim());
        entity.setPriority(normalizePriority(request.getPriority()));
        entity.setStatus(status);
        entity.setRequestedDate(
                request.getRequestedDate() != null ? request.getRequestedDate() : LocalDate.now());
        if ("Completed".equalsIgnoreCase(status)) {
            entity.setCompletedDate(LocalDate.now());
        }

        MaintenanceRequest saved = maintenanceRepository.save(entity);
        syncMachineStatus(machine);
        return saved;
    }

    public MaintenanceRequest update(Long id, MaintenanceUpdateRequest request) {
        MaintenanceRequest existing = maintenanceRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Maintenance request not found with id " + id));

        if (request.getIssueDescription() != null && !request.getIssueDescription().isBlank()) {
            existing.setIssueDescription(request.getIssueDescription().trim());
        }
        if (request.getAssignedTechnician() != null && !request.getAssignedTechnician().isBlank()) {
            existing.setAssignedTechnician(request.getAssignedTechnician().trim());
        }
        if (request.getPriority() != null && !request.getPriority().isBlank()) {
            existing.setPriority(normalizePriority(request.getPriority()));
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            String nextStatus = normalizeStatus(request.getStatus());
            existing.setStatus(nextStatus);
            if ("Completed".equalsIgnoreCase(nextStatus)) {
                existing.setCompletedDate(LocalDate.now());
                existing.getMachine().setLastMaintenanceDate(LocalDate.now());
            } else {
                existing.setCompletedDate(null);
            }
        }

        MaintenanceRequest saved = maintenanceRepository.save(existing);
        syncMachineStatus(existing.getMachine());
        return saved;
    }

    private void syncMachineStatus(Machine machine) {
        List<MaintenanceRequest> openRequests =
                maintenanceRepository.findByMachineIdAndStatusNotIgnoreCase(machine.getId(), "Completed");
        if (!openRequests.isEmpty()) {
            machine.setCurrentStatus("Under Maintenance");
        } else if ("Under Maintenance".equalsIgnoreCase(machine.getCurrentStatus())) {
            machine.setCurrentStatus("Running");
        }
        machineRepository.save(machine);
    }

    private String generateNextRequestCode() {
        long seq = 9106 + maintenanceRepository.count();
        String candidate = "WO-" + seq;
        while (maintenanceRepository.existsByRequestCodeIgnoreCase(candidate)) {
            seq++;
            candidate = "WO-" + seq;
        }
        return candidate;
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "Pending";
        for (String allowed : ALLOWED_STATUSES) {
            if (allowed.equalsIgnoreCase(status.trim())) return allowed;
        }
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid maintenance status '" + status + "'. Allowed: Pending, In Progress, Completed.");
    }

    private String normalizePriority(String priority) {
        if (priority == null || priority.isBlank()) return "Medium";
        for (String allowed : ALLOWED_PRIORITIES) {
            if (allowed.equalsIgnoreCase(priority.trim())) return allowed;
        }
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid priority '" + priority + "'. Allowed: Low, Medium, High.");
    }
}
