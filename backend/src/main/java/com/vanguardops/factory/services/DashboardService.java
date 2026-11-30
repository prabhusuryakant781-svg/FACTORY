package com.vanguardops.factory.services;

import com.vanguardops.factory.dto.DashboardResponse;
import com.vanguardops.factory.dto.DashboardResponse.ActivityItem;
import com.vanguardops.factory.dto.DashboardResponse.DailyProductionPoint;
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
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final DateTimeFormatter SHORT_DAY_FMT = DateTimeFormatter.ofPattern("dd MMM");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final EmployeeRepository employeeRepository;
    private final MachineRepository machineRepository;
    private final ProductionRecordRepository productionRepository;
    private final MaintenanceRequestRepository maintenanceRepository;
    private final SafetyIncidentRepository safetyRepository;

    public DashboardService(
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

    public DashboardResponse getDashboardSummary() {
        DashboardResponse res = new DashboardResponse();
        LocalDate today = LocalDate.now();

        long totalEmployees = employeeRepository.count();
        long presentEmployees = employeeRepository.countByPresentTodayTrue();

        long totalMachines = machineRepository.count();
        long runningMachines = machineRepository.countByCurrentStatusIgnoreCase("Running");
        long idleMachines = machineRepository.countByCurrentStatusIgnoreCase("Idle");
        long underMaintMachines = machineRepository.countByCurrentStatusIgnoreCase("Under Maintenance");
        long faultMachines = machineRepository.countByCurrentStatusIgnoreCase("Fault");

        List<ProductionRecord> todayRecords = productionRepository.findByProductionDate(today);
        long actualToday = todayRecords.stream().mapToLong(ProductionRecord::getActualProduction).sum();
        long targetToday = todayRecords.stream().mapToLong(ProductionRecord::getTargetProduction).sum();
        double completionPct = targetToday > 0
                ? Math.round(((actualToday * 100.0) / targetToday) * 10.0) / 10.0
                : 0.0;

        List<MaintenanceRequest> allMaint = maintenanceRepository.findAllByOrderByRequestedDateDescIdDesc();
        List<MaintenanceRequest> pendingMaint = allMaint.stream()
                .filter(m -> !"Completed".equalsIgnoreCase(m.getStatus()))
                .toList();

        List<SafetyIncident> unresolvedSafety = safetyRepository
                .findByStatusNotIgnoreCaseOrderByIncidentDateDescIdDesc("Resolved");

        res.setTotalEmployees(totalEmployees);
        res.setPresentEmployees(presentEmployees);
        res.setTotalMachines(totalMachines);
        res.setRunningMachines(runningMachines);
        res.setIdleMachines(idleMachines);
        res.setUnderMaintenanceMachines(underMaintMachines);
        res.setFaultMachines(faultMachines);
        res.setTotalProductionToday(actualToday);
        res.setDailyProductionTarget(targetToday);
        res.setProductionCompletionPercentage(completionPct);
        res.setPendingMaintenanceRequests(pendingMaint.size());
        res.setOpenSafetyIncidents(unresolvedSafety.size());

        res.setProductionChart(buildSevenDayChart(today));
        res.setMachineStatusOverview(buildMachineStatusOverview(
                runningMachines, idleMachines, underMaintMachines, faultMachines, totalMachines));
        res.setPendingMaintenanceList(pendingMaint);
        res.setUnresolvedSafetyIncidents(unresolvedSafety);
        res.setRecentActivities(buildRecentActivities(allMaint, unresolvedSafety));
        return res;
    }

    private List<DailyProductionPoint> buildSevenDayChart(LocalDate today) {
        LocalDate start = today.minusDays(6);
        List<ProductionRecord> weekRecords =
                productionRepository.findByProductionDateBetweenOrderByProductionDateAsc(start, today);

        List<DailyProductionPoint> points = new ArrayList<>();
        for (int i = 0; i < 7; i++) {
            LocalDate day = start.plusDays(i);
            long dayTarget = weekRecords.stream()
                    .filter(r -> day.equals(r.getProductionDate()))
                    .mapToLong(ProductionRecord::getTargetProduction)
                    .sum();
            long dayActual = weekRecords.stream()
                    .filter(r -> day.equals(r.getProductionDate()))
                    .mapToLong(ProductionRecord::getActualProduction)
                    .sum();
            double pct = dayTarget > 0
                    ? Math.round(((dayActual * 100.0) / dayTarget) * 10.0) / 10.0
                    : 0.0;
            points.add(new DailyProductionPoint(
                    day.toString(),
                    day.format(SHORT_DAY_FMT),
                    dayTarget,
                    dayActual,
                    pct));
        }
        return points;
    }

    private List<Map<String, Object>> buildMachineStatusOverview(
            long running, long idle, long maintenance, long fault, long total) {
        List<Map<String, Object>> overview = new ArrayList<>();
        overview.add(statusEntry("Running", running, total));
        overview.add(statusEntry("Idle", idle, total));
        overview.add(statusEntry("Under Maintenance", maintenance, total));
        overview.add(statusEntry("Fault", fault, total));
        return overview;
    }

    private Map<String, Object> statusEntry(String label, long count, long total) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("status", label);
        map.put("count", count);
        map.put("percentage", total > 0 ? Math.round(((count * 100.0) / total) * 10.0) / 10.0 : 0.0);
        return map;
    }

    private List<ActivityItem> buildRecentActivities(
            List<MaintenanceRequest> allMaint,
            List<SafetyIncident> unresolvedSafety) {
        record TimestampedActivity(Instant ts, ActivityItem item) {}
        List<TimestampedActivity> items = new ArrayList<>();
        ZoneId zone = ZoneId.systemDefault();

        for (ProductionRecord pr : productionRepository.findAllByOrderByProductionDateDescIdDesc().stream().limit(4).toList()) {
            Instant ts = pr.getUpdatedAt() != null ? pr.getUpdatedAt() : Instant.now();
            items.add(new TimestampedActivity(ts, new ActivityItem(
                    pr.getMachine().getMachineCode(),
                    "logged " + pr.getBatchCode(),
                    pr.getActualProduction() + " / " + pr.getTargetProduction() + " units (" + pr.getCompletionPercentage() + "%)",
                    TIME_FMT.format(ts.atZone(zone)),
                    false)));
        }

        for (MaintenanceRequest mr : allMaint.stream().limit(4).toList()) {
            Instant ts = mr.getUpdatedAt() != null ? mr.getUpdatedAt() : Instant.now();
            items.add(new TimestampedActivity(ts, new ActivityItem(
                    mr.getAssignedTechnician(),
                    "marked " + mr.getRequestCode() + " " + mr.getStatus(),
                    mr.getMachine().getMachineCode() + " · " + mr.getIssueDescription(),
                    TIME_FMT.format(ts.atZone(zone)),
                    !"Completed".equalsIgnoreCase(mr.getStatus()))));
        }

        for (SafetyIncident si : safetyRepository.findAllByOrderByIncidentDateDescIdDesc().stream().limit(4).toList()) {
            Instant ts = si.getUpdatedAt() != null ? si.getUpdatedAt() : Instant.now();
            items.add(new TimestampedActivity(ts, new ActivityItem(
                    si.getReportedBy(),
                    "reported " + si.getIncidentCode(),
                    si.getTitle() + " · " + si.getStatus(),
                    TIME_FMT.format(ts.atZone(zone)),
                    !"Resolved".equalsIgnoreCase(si.getStatus()))));
        }

        for (Employee emp : employeeRepository.findAllByOrderByIdDesc().stream().limit(3).toList()) {
            Instant ts = emp.getUpdatedAt() != null ? emp.getUpdatedAt() : Instant.now();
            items.add(new TimestampedActivity(ts, new ActivityItem(
                    emp.getFullName(),
                    "updated roster (" + emp.getEmployeeCode() + ")",
                    emp.getDepartment() + " · " + emp.getEmploymentStatus(),
                    TIME_FMT.format(ts.atZone(zone)),
                    false)));
        }

        for (Machine m : machineRepository.findAllByOrderByIdDesc().stream().limit(3).toList()) {
            Instant ts = m.getUpdatedAt() != null ? m.getUpdatedAt() : Instant.now();
            items.add(new TimestampedActivity(ts, new ActivityItem(
                    m.getMachineCode(),
                    "status: " + m.getCurrentStatus(),
                    m.getMachineName() + " · " + m.getDepartment(),
                    TIME_FMT.format(ts.atZone(zone)),
                    "Fault".equalsIgnoreCase(m.getCurrentStatus()))));
        }

        return items.stream()
                .sorted(Comparator.comparing(TimestampedActivity::ts).reversed())
                .limit(6)
                .map(TimestampedActivity::item)
                .toList();
    }
}
