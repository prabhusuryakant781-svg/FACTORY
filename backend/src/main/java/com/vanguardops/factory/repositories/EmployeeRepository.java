package com.vanguardops.factory.repositories;

import com.vanguardops.factory.models.Employee;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmployeeCodeIgnoreCase(String employeeCode);
    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);
    boolean existsByEmployeeCodeIgnoreCaseAndIdNot(String employeeCode, Long id);
    List<Employee> findAllByOrderByIdDesc();
    long countByEmploymentStatusIgnoreCase(String employmentStatus);
    long countByPresentTodayTrue();
}
