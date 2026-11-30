package com.vanguardops.factory.controllers;

import com.vanguardops.factory.dto.ProductionRequest;
import com.vanguardops.factory.models.ProductionRecord;
import com.vanguardops.factory.services.ProductionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/production")
public class ProductionController {

    private final ProductionService productionService;

    public ProductionController(ProductionService productionService) {
        this.productionService = productionService;
    }

    @GetMapping
    public List<ProductionRecord> list() {
        return productionService.findAll();
    }

    @PostMapping
    public ResponseEntity<ProductionRecord> create(@Valid @RequestBody ProductionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productionService.create(request));
    }
}
