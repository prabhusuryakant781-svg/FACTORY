package com.vanguardops.factory.services;

import com.vanguardops.factory.exception.ApiException;
import com.vanguardops.factory.models.Employee;
import com.vanguardops.factory.repositories.EmployeeRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Transactional(readOnly = true)
    public List<Employee> findAll(String search, String department) {
        String q = search == null ? "" : search.trim().toLowerCase();
        String dept = department == null ? "all" : department.trim();
        return employeeRepository.findAllByOrderByIdDesc().stream()
                .filter(emp -> q.isEmpty()
                        || emp.getEmployeeCode().toLowerCase().contains(q)
                        || emp.getFullName().toLowerCase().contains(q)
                        || emp.getDesignation().toLowerCase().contains(q)
                        || emp.getDepartment().toLowerCase().contains(q))
                .filter(emp -> "all".equalsIgnoreCase(dept) || dept.isEmpty()
                        || emp.getDepartment().equalsIgnoreCase(dept))
                .toList();
    }

    public Employee create(Employee payload) {
        String code = payload.getEmployeeCode().trim().toUpperCase();
        if (employeeRepository.existsByEmployeeCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Employee ID '" + code + "' already exists. Please use a unique Employee ID.");
        }
        payload.setId(null);
        payload.setEmployeeCode(code);
        payload.setFullName(payload.getFullName().trim());
        payload.setDepartment(payload.getDepartment().trim());
        payload.setDesignation(payload.getDesignation().trim());
        payload.setContactNumber(payload.getContactNumber().trim());
        payload.setShift(payload.getShift().trim());
        String status = normalizeStatus(payload.getEmploymentStatus());
        payload.setEmploymentStatus(status);
        if (payload.getPresentToday() == null) {
            payload.setPresentToday("Active".equalsIgnoreCase(status));
        } else if (!"Active".equalsIgnoreCase(status)) {
            payload.setPresentToday(false);
        }
        return employeeRepository.save(payload);
    }

    public Employee update(Long id, Employee payload) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found with id " + id));

        String code = payload.getEmployeeCode().trim().toUpperCase();
        if (employeeRepository.existsByEmployeeCodeIgnoreCaseAndIdNot(code, id)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Employee ID '" + code + "' is already assigned to another employee.");
        }

        existing.setEmployeeCode(code);
        existing.setFullName(payload.getFullName().trim());
        existing.setDepartment(payload.getDepartment().trim());
        existing.setDesignation(payload.getDesignation().trim());
        existing.setContactNumber(payload.getContactNumber().trim());
        existing.setShift(payload.getShift().trim());
        String status = normalizeStatus(payload.getEmploymentStatus());
        existing.setEmploymentStatus(status);
        if (!"Active".equalsIgnoreCase(status)) {
            existing.setPresentToday(false);
        } else if (payload.getPresentToday() != null) {
            existing.setPresentToday(payload.getPresentToday());
        }
        return employeeRepository.save(existing);
    }

    public void delete(Long id) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found with id " + id));
        employeeRepository.delete(existing);
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "Active";
        }
        String trimmed = status.trim();
        if ("Active".equalsIgnoreCase(trimmed)) return "Active";
        if ("On Leave".equalsIgnoreCase(trimmed)) return "On Leave";
        if ("Inactive".equalsIgnoreCase(trimmed)) return "Inactive";
        throw new ApiException(HttpStatus.BAD_REQUEST,
                "Invalid employment status '" + trimmed + "'. Allowed: Active, On Leave, Inactive.");
    }
}
