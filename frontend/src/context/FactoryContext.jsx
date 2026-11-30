import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  dashboardApi,
  employeesApi,
  machinesApi,
  maintenanceApi,
  productionApi,
  safetyApi,
} from '../services/api';

const FactoryContext = createContext(null);

export const PLANTS = [
  { id: 'PLT-01', label: 'PLT-01 · Detroit North', fullName: 'PLT-01 · Detroit North Assembly', shortName: 'Detroit North Assembly' },
  { id: 'PLT-02', label: 'PLT-02 · Toledo Stamping', fullName: 'PLT-02 · Toledo Stamping Works', shortName: 'Toledo Stamping Works' },
  { id: 'PLT-03', label: 'PLT-03 · Cleveland Mill', fullName: 'PLT-03 · Cleveland Precision Mill', shortName: 'Cleveland Precision Mill' },
];

const INITIAL_ROTATIONS = [
  { line: 'Line 01 · Chassis Weld', shiftA: 92, shiftB: 88, shiftC: 74, status: 'Verified' },
  { line: 'Line 02 · Stamping', shiftA: 86, shiftB: 82, shiftC: 70, status: 'Verified' },
  { line: 'Line 03 · CNC Milling', shiftA: 78, shiftB: 74, shiftC: 68, status: '2 Vacancies' },
  { line: 'Line 04 · Final Assembly', shiftA: 86, shiftB: 74, shiftC: 72, status: 'Verified' },
];

const INITIAL_REPORTS = [
  { id: 'RPT-1', title: 'Weekly OEE & Throughput Summary', meta: 'Generated 26 Nov 2026 · 10:05', status: 'Ready' },
  { id: 'RPT-2', title: 'Shift Attendance & Overtime Audit', meta: 'Generated 25 Nov 2026 · 18:00', status: 'Archived' },
  { id: 'RPT-3', title: 'Monthly EHS Compliance Ledger', meta: 'Generated 24 Nov 2026 · 08:30', status: 'Archived' },
];

export function FactoryProvider({ children }) {
  const [selectedPlant, setSelectedPlant] = useState(PLANTS[0]);
  const [user, setUser] = useState({
    name: 'Elena Vance',
    initials: 'EV',
    role: 'Operations Director',
    email: 'elena.vance@facinfo.io',
  });

  const [dashboard, setDashboard] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [machines, setMachines] = useState([]);
  const [productionRecords, setProductionRecords] = useState([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState([]);
  const [safetyIncidents, setSafetyIncidents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [rotations, setRotations] = useState(INITIAL_ROTATIONS);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [settings, setSettings] = useState({
    plantName: 'Detroit North Assembly',
    facilityCode: 'PLT-01',
    dailyQuota: 12000,
    timezone: 'America/Detroit (EST)',
    escalateOverdueMaint: true,
    requireHandoffSignoff: true,
  });

  const refreshAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashData, empData, machData, prodData, maintData, safetyData] = await Promise.all([
        dashboardApi.getSummary(),
        employeesApi.list(),
        machinesApi.list(),
        productionApi.list(),
        maintenanceApi.list(),
        safetyApi.list(),
      ]);
      setDashboard(dashData);
      setEmployees(empData);
      setMachines(machData);
      setProductionRecords(prodData);
      setMaintenanceRequests(maintData);
      setSafetyIncidents(safetyData);
      setApiError(null);
    } catch (err) {
      setApiError(err.message || 'Backend service unavailable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const refreshDashboardAnd = async (...tasks) => {
    await Promise.all([
      dashboardApi.getSummary().then(setDashboard),
      ...tasks,
    ]);
    setApiError(null);
  };

  const createEmployee = async (payload) => {
    const created = await employeesApi.create(payload);
    await refreshDashboardAnd(employeesApi.list().then(setEmployees));
    return created;
  };

  const updateEmployee = async (id, payload) => {
    const updated = await employeesApi.update(id, payload);
    await refreshDashboardAnd(employeesApi.list().then(setEmployees));
    return updated;
  };

  const deleteEmployee = async (id) => {
    await employeesApi.remove(id);
    await refreshDashboardAnd(employeesApi.list().then(setEmployees));
  };

  const createMachine = async (payload) => {
    const created = await machinesApi.create(payload);
    await refreshDashboardAnd(machinesApi.list().then(setMachines));
    return created;
  };

  const updateMachine = async (id, payload) => {
    const updated = await machinesApi.update(id, payload);
    await refreshDashboardAnd(machinesApi.list().then(setMachines));
    return updated;
  };

  const deleteMachine = async (id) => {
    await machinesApi.remove(id);
    await refreshDashboardAnd(machinesApi.list().then(setMachines));
  };

  const createProductionRecord = async (payload) => {
    const created = await productionApi.create(payload);
    await refreshDashboardAnd(productionApi.list().then(setProductionRecords));
    return created;
  };

  const createMaintenanceRequest = async (payload) => {
    const created = await maintenanceApi.create(payload);
    await refreshDashboardAnd(
      maintenanceApi.list().then(setMaintenanceRequests),
      machinesApi.list().then(setMachines)
    );
    return created;
  };

  const updateMaintenanceRequest = async (id, payload) => {
    const updated = await maintenanceApi.update(id, payload);
    await refreshDashboardAnd(
      maintenanceApi.list().then(setMaintenanceRequests),
      machinesApi.list().then(setMachines)
    );
    return updated;
  };

  const createSafetyIncident = async (payload) => {
    const created = await safetyApi.create(payload);
    await refreshDashboardAnd(safetyApi.list().then(setSafetyIncidents));
    return created;
  };

  const updateSafetyIncident = async (id, payload) => {
    const updated = await safetyApi.update(id, payload);
    await refreshDashboardAnd(safetyApi.list().then(setSafetyIncidents));
    return updated;
  };

  const assignShift = ({ line, shiftBlock }) => {
    const key = shiftBlock.startsWith('Shift A')
      ? 'shiftA'
      : shiftBlock.startsWith('Shift B')
        ? 'shiftB'
        : 'shiftC';
    setRotations((prev) =>
      prev.map((row) =>
        row.line === line ? { ...row, [key]: row[key] + 1, status: 'Verified' } : row
      )
    );
  };

  const generateReport = ({ reportType, dateRange }) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setReports((prev) => [
      {
        id: `RPT-${Date.now()}`,
        title: `${reportType} (${dateRange})`,
        meta: `Generated today · ${time}`,
        status: 'Ready',
      },
      ...prev,
    ]);
  };

  const saveSettings = (nextSettings) => {
    setSettings(nextSettings);
  };

  const selectPlantByLabel = (label) => {
    const found = PLANTS.find((p) => p.label === label || p.id === label);
    if (found) setSelectedPlant(found);
  };

  const openMaintCount = useMemo(
    () =>
      dashboard
        ? dashboard.pendingMaintenanceRequests
        : maintenanceRequests.filter((m) => m.status !== 'Completed').length,
    [dashboard, maintenanceRequests]
  );

  const openSafetyCount = useMemo(
    () =>
      dashboard
        ? dashboard.openSafetyIncidents
        : safetyIncidents.filter((s) => s.status !== 'Resolved').length,
    [dashboard, safetyIncidents]
  );

  const alerts = useMemo(() => {
    const maintAlerts = maintenanceRequests
      .filter((m) => m.status !== 'Completed')
      .map((m) => ({
        id: `MAINT-${m.id}`,
        title: `${m.requestCode} · ${m.machine?.machineCode || 'Machine'} (${m.status})`,
        meta: `Maintenance · ${m.assignedTechnician}`,
      }));
    const safetyAlerts = safetyIncidents
      .filter((s) => s.status !== 'Resolved')
      .map((s) => ({
        id: `SAFE-${s.id}`,
        title: `${s.incidentCode} · ${s.title}`,
        meta: `Safety (${s.priority}) · ${s.status}`,
      }));
    return [...maintAlerts, ...safetyAlerts];
  }, [maintenanceRequests, safetyIncidents]);

  return (
    <FactoryContext.Provider
      value={{
        plants: PLANTS,
        selectedPlant,
        selectPlantByLabel,
        user,
        setUser,
        loading,
        apiError,
        refreshAll,
        dashboard,
        employees,
        createEmployee,
        updateEmployee,
        deleteEmployee,
        machines,
        createMachine,
        updateMachine,
        deleteMachine,
        productionRecords,
        createProductionRecord,
        maintenanceRequests,
        createMaintenanceRequest,
        updateMaintenanceRequest,
        safetyIncidents,
        createSafetyIncident,
        updateSafetyIncident,
        rotations,
        assignShift,
        reports,
        generateReport,
        settings,
        saveSettings,
        openMaintCount,
        openSafetyCount,
        alerts,
      }}
    >
      {children}
    </FactoryContext.Provider>
  );
}

export function useFactory() {
  const ctx = useContext(FactoryContext);
  if (!ctx) throw new Error('useFactory must be used inside FactoryProvider');
  return ctx;
}
