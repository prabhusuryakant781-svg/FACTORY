package com.vanguardops.factory.controllers;

import com.vanguardops.factory.dto.SafetyCreateRequest;
import com.vanguardops.factory.dto.SafetyUpdateRequest;
import com.vanguardops.factory.models.SafetyIncident;
import com.vanguardops.factory.services.SafetyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/safety")
public class SafetyController {

    private final SafetyService safetyService;

    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    @GetMapping
    public List<SafetyIncident> list() {
        return safetyService.findAll();
    }

    @PostMapping
    public ResponseEntity<SafetyIncident> create(@Valid @RequestBody SafetyCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(safetyService.create(request));
    }

    @PutMapping("/{id}")
    public SafetyIncident update(
            @PathVariable Long id,
            @RequestBody SafetyUpdateRequest request) {
        return safetyService.update(id, request);
    }
}
