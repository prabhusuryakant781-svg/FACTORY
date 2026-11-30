package com.vanguardops.factory.services;

import com.vanguardops.factory.dto.SafetyCreateRequest;
import com.vanguardops.factory.dto.SafetyUpdateRequest;
import com.vanguardops.factory.exception.ApiException;
import com.vanguardops.factory.models.SafetyIncident;
import com.vanguardops.factory.repositories.SafetyIncidentRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SafetyService {

    private static final Set<String> ALLOWED_PRIORITIES = Set.of("Low", "Medium", "High");
    private static final Set<String> ALLOWED_STATUSES = Set.of("Open", "Investigating", "Resolved");

    private final SafetyIncidentRepository safetyRepository;

    public SafetyService(SafetyIncidentRepository safetyRepository) {
        this.safetyRepository = safetyRepository;
    }

    @Transactional(readOnly = true)
    public List<SafetyIncident> findAll() {
        return safetyRepository.findAllByOrderByIncidentDateDescIdDesc();
    }

    public SafetyIncident create(SafetyCreateRequest request) {
        String code = request.getIncidentCode();
        if (code == null || code.isBlank()) {
            code = generateNextIncidentCode();
        } else {
            code = code.trim().toUpperCase();
            if (safetyRepository.existsByIncidentCodeIgnoreCase(code)) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "Incident code '" + code + "' already exists.");
            }
        }

        SafetyIncident incident = new SafetyIncident();
        incident.setIncidentCode(code);
        incident.setTitle(request.getTitle().trim());
        incident.setDescription(request.getDescription().trim());
        incident.setLocation(request.getLocation().trim());
        incident.setPriority(normalizePriority(request.getPriority()));
        incident.setStatus(normalizeStatus(request.getStatus()));
        incident.setIncidentDate(
                request.getIncidentDate() != null ? request.getIncidentDate() : LocalDate.now());
        incident.setReportedBy(request.getReportedBy().trim());
        return safetyRepository.save(incident);
    }

    public SafetyIncident update(Long id, SafetyUpdateRequest request) {
        SafetyIncident existing = safetyRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                        "Safety incident not found with id " + id));

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            existing.setTitle(request.getTitle().trim());
        }
        if (request.getDescription() != null && !request.getDescription().isBlank()) {
            existing.setDescription(request.getDescription().trim());
        }
        if (request.getLocation() != null && !request.getLocation().isBlank()) {
            existing.setLocation(request.getLocation().trim());
        }
        if (request.getPriority() != null && !request.getPriority().isBlank()) {
            existing.setPriority(normalizePriority(request.getPriority()));
        }
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            existing.setStatus(normalizeStatus(request.getStatus()));
        }
        return safetyRepository.save(existing);
    }

    private String generateNextIncidentCode() {
        long seq = 410 + safetyRepository.count();
        String candidate = "INC-" + seq;
        while (safetyRepository.existsByIncidentCodeIgnoreCase(candidate)) {
            seq++;
            candidate = "INC-" + seq;
        }
        return candidate;
    }

    private String normalizePriority(String priority) {
        if (priority == null || priority.isBlank()) return "Medium";
        for (String allowed : ALLOWED_PRIORITIES) {
            if (allowed.equalsIgnoreCase(priority.trim())) return allowed;
        }
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid priority '" + priority + "'. Allowed: Low, Medium, High.");
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "Open";
        for (String allowed : ALLOWED_STATUSES) {
            if (allowed.equalsIgnoreCase(status.trim())) return allowed;
        }
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid safety status '" + status + "'. Allowed: Open, Investigating, Resolved.");
    }
}
