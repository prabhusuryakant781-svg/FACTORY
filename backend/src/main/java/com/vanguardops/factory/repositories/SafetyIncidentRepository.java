package com.vanguardops.factory.repositories;

import com.vanguardops.factory.models.SafetyIncident;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SafetyIncidentRepository extends JpaRepository<SafetyIncident, Long> {
    boolean existsByIncidentCodeIgnoreCase(String incidentCode);
    List<SafetyIncident> findAllByOrderByIncidentDateDescIdDesc();
    List<SafetyIncident> findByStatusNotIgnoreCaseOrderByIncidentDateDescIdDesc(String status);
    long countByStatusNotIgnoreCase(String status);
}
