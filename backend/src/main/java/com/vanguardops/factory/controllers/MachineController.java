package com.vanguardops.factory.controllers;

import com.vanguardops.factory.models.Machine;
import com.vanguardops.factory.services.MachineService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/machines")
public class MachineController {

    private final MachineService machineService;

    public MachineController(MachineService machineService) {
        this.machineService = machineService;
    }

    @GetMapping
    public List<Machine> list(@RequestParam(required = false) String status) {
        return machineService.findAll(status);
    }

    @GetMapping("/{id}")
    public Machine getById(@PathVariable Long id) {
        return machineService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Machine> create(@Valid @RequestBody Machine machine) {
        return ResponseEntity.status(HttpStatus.CREATED).body(machineService.create(machine));
    }

    @PutMapping("/{id}")
    public Machine update(@PathVariable Long id, @Valid @RequestBody Machine machine) {
        return machineService.update(id, machine);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        machineService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
