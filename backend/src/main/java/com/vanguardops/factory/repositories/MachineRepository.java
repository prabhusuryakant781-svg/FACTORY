package com.vanguardops.factory.repositories;

import com.vanguardops.factory.models.Machine;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MachineRepository extends JpaRepository<Machine, Long> {
    Optional<Machine> findByMachineCodeIgnoreCase(String machineCode);
    boolean existsByMachineCodeIgnoreCase(String machineCode);
    boolean existsByMachineCodeIgnoreCaseAndIdNot(String machineCode, Long id);
    List<Machine> findAllByOrderByIdDesc();
    long countByCurrentStatusIgnoreCase(String currentStatus);
}
