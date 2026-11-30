package com.vanguardops.factory.config;

import com.vanguardops.factory.models.Employee;
import com.vanguardops.factory.models.Machine;
import com.vanguardops.factory.models.MaintenanceRequest;
import com.vanguardops.factory.models.ProductionRecord;
import com.vanguardops.factory.models.SafetyIncident;
import com.vanguardops.factory.repositories.EmployeeRepository;
import com.vanguardops.factory.repositories.MachineRepository;
import com.vanguardops.factory.repositories.MaintenanceRequestRepository;
import com.vanguardops.factory.repositories.ProductionRecordRepository;
import com.vanguardops.factory.repositories.SafetyIncidentRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final MachineRepository machineRepository;
    private final ProductionRecordRepository productionRepository;
    private final MaintenanceRequestRepository maintenanceRepository;
    private final SafetyIncidentRepository safetyRepository;

    public DataSeeder(
            EmployeeRepository employeeRepository,
            MachineRepository machineRepository,
            ProductionRecordRepository productionRepository,
            MaintenanceRequestRepository maintenanceRepository,
            SafetyIncidentRepository safetyRepository) {
        this.employeeRepository = employeeRepository;
        this.machineRepository = machineRepository;
        this.productionRepository = productionRepository;
        this.maintenanceRepository = maintenanceRepository;
        this.safetyRepository = safetyRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedEmployees();
        List<Machine> machines = seedMachines();
        seedProduction(machines);
        seedMaintenance(machines);
        seedSafety();
    }

    private void seedEmployees() {
        if (employeeRepository.count() > 0) return;

        employeeRepository.saveAll(List.of(
                emp("EMP-1042", "Marek Kowalski", "Assembly", "Lead Line Operator", "+1-313-555-0142", "Shift A (06:00)", "Active", true),
                emp("EMP-1108", "Priya Nair", "CNC Machining", "CNC Specialist", "+1-313-555-0108", "Shift A (06:00)", "Active", true),
                emp("EMP-0894", "Devon Mercer", "Maintenance", "Senior Millwright", "+1-313-555-0194", "Shift A (06:00)", "Active", true),
                emp("EMP-1219", "Hannah Lindqvist", "Quality & Safety", "Safety Compliance Officer", "+1-313-555-0119", "Shift B (14:00)", "Active", true),
                emp("EMP-1240", "Carlos Mendez", "Assembly", "Chassis Weld Technician", "+1-313-555-0140", "Shift A (06:00)", "Active", true),
                emp("EMP-1255", "Rina Patel", "Stamping", "Shift B Supervisor", "+1-313-555-0155", "Shift B (14:00)", "Active", true),
                emp("EMP-1261", "Samira Haddad", "Maintenance", "Controls Engineer", "+1-313-555-0161", "Shift A (06:00)", "Active", true),
                emp("EMP-1274", "Tariq Al-Mansoor", "CNC Machining", "Shift C Supervisor", "+1-313-555-0174", "Shift C (22:00)", "Active", false),
                emp("EMP-1288", "Claire Dubois", "Quality & Safety", "Quality Inspector", "+1-313-555-0188", "Shift B (14:00)", "On Leave", false),
                emp("EMP-1302", "Kenji Takahashi", "Stamping", "Press Line Operator", "+1-313-555-0102", "Shift A (06:00)", "Active", true)
        ));
    }

    private List<Machine> seedMachines() {
        if (machineRepository.count() > 0) {
            return machineRepository.findAll();
        }
        LocalDate today = LocalDate.now();
        return machineRepository.saveAll(List.of(
                machine("MCH-014", "Hydraulic Press Line A", "Hydraulic Press", "Stamping", "Running", today.minusDays(12), 4820),
                machine("CNC-004", "5-Axis CNC Milling Unit 04", "CNC Mill", "CNC Machining", "Under Maintenance", today.minusDays(42), 6190),
                machine("WLD-021", "Automated Chassis Welder 21", "Robotic Welder", "Assembly", "Running", today.minusDays(7), 3410),
                machine("PRS-008", "Die-Cast Stamping Press 08", "Stamping Press", "Stamping", "Idle", today.minusDays(18), 2940),
                machine("CNV-011", "Final Assembly Conveyor B1", "Assembly Conveyor", "Assembly", "Running", today.minusDays(5), 5120),
                machine("CNC-009", "Precision Rotor Lathe 09", "CNC Lathe", "CNC Machining", "Fault", today.minusDays(29), 4380)
        ));
    }

    private void seedProduction(List<Machine> machines) {
        if (productionRepository.count() > 0 || machines.isEmpty()) return;

        Machine mch014 = findMachine(machines, "MCH-014");
        Machine cnc004 = findMachine(machines, "CNC-004");
        Machine wld021 = findMachine(machines, "WLD-021");
        Machine cnv011 = findMachine(machines, "CNV-011");
        LocalDate today = LocalDate.now();

        productionRepository.saveAll(List.of(
                prod("BCH-878", "AX-400 Chassis Frame", wld021, today.minusDays(6), 2000, 1890, 24, "Normal Shift A run"),
                prod("BCH-879", "ST-220 Stamped Housing", mch014, today.minusDays(5), 2200, 2110, 18, "High press throughput"),
                prod("BCH-880", "CM-90 Precision Rotor", cnc004, today.minusDays(4), 1800, 1690, 22, "Tooling changeover mid-shift"),
                prod("BCH-881", "FA-100 Drive Assembly", cnv011, today.minusDays(3), 2400, 2320, 15, "On schedule"),
                prod("BCH-882", "AX-400 Chassis Frame", wld021, today.minusDays(2), 2500, 2410, 19, "Verified by QA"),
                prod("BCH-883", "ST-220 Stamped Housing", mch014, today.minusDays(1), 2600, 2490, 21, "Shift A + B combined"),
                prod("BCH-884", "AX-400 Chassis Frame", wld021, today, 3000, 2730, 14, "Active Shift A batch"),
                prod("BCH-885", "ST-220 Stamped Housing", mch014, today, 3000, 2520, 18, "Active stamping run"),
                prod("BCH-886", "FA-100 Drive Assembly", cnv011, today, 3000, 2850, 11, "Final assembly line")
        ));
    }

    private void seedMaintenance(List<Machine> machines) {
        if (maintenanceRepository.count() > 0 || machines.isEmpty()) return;

        Machine cnc004 = findMachine(machines, "CNC-004");
        Machine cnc009 = findMachine(machines, "CNC-009");
        Machine mch014 = findMachine(machines, "MCH-014");
        LocalDate today = LocalDate.now();

        maintenanceRepository.saveAll(List.of(
                maint("WO-9102", cnc004, "Spindle vibration and calibration drift beyond 0.02mm tolerance", "Devon Mercer", "High", "In Progress", today.minusDays(1), null),
                maint("WO-9105", cnc009, "Coolant pressure sensor fault triggering emergency interlock", "Samira Haddad", "High", "Pending", today, null),
                maint("WO-9098", mch014, "500-hour hydraulic seal inspection and pressure test", "Devon Mercer", "Medium", "Completed", today.minusDays(5), today.minusDays(4))
        ));
    }

    private void seedSafety() {
        if (safetyRepository.count() > 0) return;

        LocalDate today = LocalDate.now();
        safetyRepository.saveAll(List.of(
                safety("INC-409", "Bay B2 Coolant Spill", "Coolant leak from CNC-004 line contained with absorbent barriers; slip hazard signage placed.", "Bay B2 · Forklift Lane", "High", "Open", today, "Hannah Lindqvist"),
                safety("INC-408", "Missing Hearing Protection During Audit", "Two temporary operators observed without ear protection near stamping line during shift handover.", "Line 02 · Station 4", "Medium", "Investigating", today.minusDays(1), "Marek Kowalski"),
                safety("INC-407", "Pallet Jack Wheel Lock Wear", "Routine loading dock inspection flagged worn brake pad on pallet jack #4; unit swapped and repaired.", "Loading Dock 03", "Low", "Resolved", today.minusDays(3), "Carlos Mendez")
        ));
    }

    private Machine findMachine(List<Machine> machines, String code) {
        return machines.stream()
                .filter(m -> code.equalsIgnoreCase(m.getMachineCode()))
                .findFirst()
                .orElse(machines.get(0));
    }

    private Employee emp(String code, String name, String dept, String role, String contact, String shift, String status, boolean present) {
        Employee e = new Employee();
        e.setEmployeeCode(code);
        e.setFullName(name);
        e.setDepartment(dept);
        e.setDesignation(role);
        e.setContactNumber(contact);
        e.setShift(shift);
        e.setEmploymentStatus(status);
        e.setPresentToday(present);
        return e;
    }

    private Machine machine(String code, String name, String type, String dept, String status, LocalDate lastMaint, int hours) {
        Machine m = new Machine();
        m.setMachineCode(code);
        m.setMachineName(name);
        m.setMachineType(type);
        m.setDepartment(dept);
        m.setCurrentStatus(status);
        m.setLastMaintenanceDate(lastMaint);
        m.setLoggedHours(hours);
        return m;
    }

    private ProductionRecord prod(String code, String sku, Machine machine, LocalDate date, int target, int actual, int scrap, String notes) {
        ProductionRecord r = new ProductionRecord();
        r.setBatchCode(code);
        r.setProductSku(sku);
        r.setMachine(machine);
        r.setProductionDate(date);
        r.setTargetProduction(target);
        r.setActualProduction(actual);
        r.setScrapCount(scrap);
        r.setNotes(notes);
        return r;
    }

    private MaintenanceRequest maint(String code, Machine machine, String issue, String tech, String priority, String status, LocalDate reqDate, LocalDate compDate) {
        MaintenanceRequest r = new MaintenanceRequest();
        r.setRequestCode(code);
        r.setMachine(machine);
        r.setIssueDescription(issue);
        r.setAssignedTechnician(tech);
        r.setPriority(priority);
        r.setStatus(status);
        r.setRequestedDate(reqDate);
        r.setCompletedDate(compDate);
        return r;
    }

    private SafetyIncident safety(String code, String title, String desc, String loc, String priority, String status, LocalDate date, String reporter) {
        SafetyIncident s = new SafetyIncident();
        s.setIncidentCode(code);
        s.setTitle(title);
        s.setDescription(desc);
        s.setLocation(loc);
        s.setPriority(priority);
        s.setStatus(status);
        s.setIncidentDate(date);
        s.setReportedBy(reporter);
        return s;
    }
}
