package com.vanguardops.factory.dto;

import com.vanguardops.factory.models.MaintenanceRequest;
import com.vanguardops.factory.models.SafetyIncident;
import java.util.List;
import java.util.Map;

public class DashboardResponse {
    private long totalEmployees;
    private long presentEmployees;
    private long totalMachines;
    private long runningMachines;
    private long idleMachines;
    private long underMaintenanceMachines;
    private long faultMachines;
    private long totalProductionToday;
    private long dailyProductionTarget;
    private double productionCompletionPercentage;
    private long pendingMaintenanceRequests;
    private long openSafetyIncidents;
    private List<DailyProductionPoint> productionChart;
    private List<Map<String, Object>> machineStatusOverview;
    private List<MaintenanceRequest> pendingMaintenanceList;
    private List<SafetyIncident> unresolvedSafetyIncidents;
    private List<ActivityItem> recentActivities;

    public static class DailyProductionPoint {
        private String date;
        private String label;
        private long target;
        private long actual;
        private double completionPercentage;

        public DailyProductionPoint(String date, String label, long target, long actual, double completionPercentage) {
            this.date = date;
            this.label = label;
            this.target = target;
            this.actual = actual;
            this.completionPercentage = completionPercentage;
        }

        public String getDate() { return date; }
        public String getLabel() { return label; }
        public long getTarget() { return target; }
        public long getActual() { return actual; }
        public double getCompletionPercentage() { return completionPercentage; }
    }

    public static class ActivityItem {
        private String actor;
        private String action;
        private String detail;
        private String time;
        private boolean highlight;

        public ActivityItem(String actor, String action, String detail, String time, boolean highlight) {
            this.actor = actor;
            this.action = action;
            this.detail = detail;
            this.time = time;
            this.highlight = highlight;
        }

        public String getActor() { return actor; }
        public String getAction() { return action; }
        public String getDetail() { return detail; }
        public String getTime() { return time; }
        public boolean isHighlight() { return highlight; }
    }

    public long getTotalEmployees() { return totalEmployees; }
    public void setTotalEmployees(long totalEmployees) { this.totalEmployees = totalEmployees; }

    public long getPresentEmployees() { return presentEmployees; }
    public void setPresentEmployees(long presentEmployees) { this.presentEmployees = presentEmployees; }

    public long getTotalMachines() { return totalMachines; }
    public void setTotalMachines(long totalMachines) { this.totalMachines = totalMachines; }

    public long getRunningMachines() { return runningMachines; }
    public void setRunningMachines(long runningMachines) { this.runningMachines = runningMachines; }

    public long getIdleMachines() { return idleMachines; }
    public void setIdleMachines(long idleMachines) { this.idleMachines = idleMachines; }

    public long getUnderMaintenanceMachines() { return underMaintenanceMachines; }
    public void setUnderMaintenanceMachines(long underMaintenanceMachines) { this.underMaintenanceMachines = underMaintenanceMachines; }

    public long getFaultMachines() { return faultMachines; }
    public void setFaultMachines(long faultMachines) { this.faultMachines = faultMachines; }

    public long getTotalProductionToday() { return totalProductionToday; }
    public void setTotalProductionToday(long totalProductionToday) { this.totalProductionToday = totalProductionToday; }

    public long getDailyProductionTarget() { return dailyProductionTarget; }
    public void setDailyProductionTarget(long dailyProductionTarget) { this.dailyProductionTarget = dailyProductionTarget; }

    public double getProductionCompletionPercentage() { return productionCompletionPercentage; }
    public void setProductionCompletionPercentage(double productionCompletionPercentage) { this.productionCompletionPercentage = productionCompletionPercentage; }

    public long getPendingMaintenanceRequests() { return pendingMaintenanceRequests; }
    public void setPendingMaintenanceRequests(long pendingMaintenanceRequests) { this.pendingMaintenanceRequests = pendingMaintenanceRequests; }

    public long getOpenSafetyIncidents() { return openSafetyIncidents; }
    public void setOpenSafetyIncidents(long openSafetyIncidents) { this.openSafetyIncidents = openSafetyIncidents; }

    public List<DailyProductionPoint> getProductionChart() { return productionChart; }
    public void setProductionChart(List<DailyProductionPoint> productionChart) { this.productionChart = productionChart; }

    public List<Map<String, Object>> getMachineStatusOverview() { return machineStatusOverview; }
    public void setMachineStatusOverview(List<Map<String, Object>> machineStatusOverview) { this.machineStatusOverview = machineStatusOverview; }

    public List<MaintenanceRequest> getPendingMaintenanceList() { return pendingMaintenanceList; }
    public void setPendingMaintenanceList(List<MaintenanceRequest> pendingMaintenanceList) { this.pendingMaintenanceList = pendingMaintenanceList; }

    public List<SafetyIncident> getUnresolvedSafetyIncidents() { return unresolvedSafetyIncidents; }
    public void setUnresolvedSafetyIncidents(List<SafetyIncident> unresolvedSafetyIncidents) { this.unresolvedSafetyIncidents = unresolvedSafetyIncidents; }

    public List<ActivityItem> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<ActivityItem> recentActivities) { this.recentActivities = recentActivities; }
}
