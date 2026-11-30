package com.vanguardops.factory.controllers;

import com.vanguardops.factory.dto.MaintenanceCreateRequest;
import com.vanguardops.factory.dto.MaintenanceUpdateRequest;
import com.vanguardops.factory.models.MaintenanceRequest;
import com.vanguardops.factory.services.MaintenanceService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @GetMapping
    public List<MaintenanceRequest> list() {
        return maintenanceService.findAll();
    }

    @PostMapping
    public ResponseEntity<MaintenanceRequest> create(@Valid @RequestBody MaintenanceCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(maintenanceService.create(request));
    }

    @PutMapping("/{id}")
    public MaintenanceRequest update(
            @PathVariable Long id,
            @RequestBody MaintenanceUpdateRequest request) {
        return maintenanceService.update(id, request);
    }
}
