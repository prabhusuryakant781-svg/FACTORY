import { createContext, useContext, useState } from 'react';

const FactoryContext = createContext(null);

export const PLANTS = [
  { id: 'PLT-01', label: 'PLT-01 · Detroit North', fullName: 'PLT-01 · Detroit North Assembly', shortName: 'Detroit North Assembly' },
  { id: 'PLT-02', label: 'PLT-02 · Toledo Stamping', fullName: 'PLT-02 · Toledo Stamping Works', shortName: 'Toledo Stamping Works' },
  { id: 'PLT-03', label: 'PLT-03 · Cleveland Mill', fullName: 'PLT-03 · Cleveland Precision Mill', shortName: 'Cleveland Precision Mill' },
];

const INITIAL_EMPLOYEES = [
  { id: 'EMP-1042', name: 'Marek Kowalski', role: 'Lead Line Operator', department: 'Assembly', shift: 'Shift A (06:00)', status: 'On Floor' },
  { id: 'EMP-1108', name: 'Priya Nair', role: 'CNC Specialist', department: 'CNC Machining', shift: 'Shift A (06:00)', status: 'On Floor' },
  { id: 'EMP-0894', name: 'Devon Mercer', role: 'Senior Millwright', department: 'Maintenance', shift: 'Shift A (06:00)', status: 'Cert Renewal' },
  { id: 'EMP-1219', name: 'Hannah Lindqvist', role: 'Safety Compliance Officer', department: 'Quality & Safety', shift: 'Shift B (14:00)', status: 'Scheduled' },
];

const INITIAL_ROTATIONS = [
  { line: 'Line 01 · Chassis Weld', shiftA: 92, shiftB: 88, shiftC: 74, status: 'Verified' },
  { line: 'Line 02 · Stamping', shiftA: 86, shiftB: 82, shiftC: 70, status: 'Verified' },
  { line: 'Line 03 · CNC Milling', shiftA: 78, shiftB: 74, shiftC: 68, status: '2 Vacancies' },
  { line: 'Line 04 · Final Assembly', shiftA: 86, shiftB: 74, shiftC: 72, status: 'Verified' },
];

const INITIAL_MACHINES = [
  { id: 'MCH-014', name: 'Hydraulic Press Line A', lineBay: 'Line 02 · Bay A4', loggedHours: '4,820 hrs', nextService: '04 Dec 2026', overdue: false, status: 'Operational' },
  { id: 'CNC-004', name: '5-Axis CNC Milling Unit 04', lineBay: 'Line 03 · Bay B2', loggedHours: '6,190 hrs', nextService: 'Overdue (4h)', overdue: true, status: 'Maintenance' },
  { id: 'WLD-021', name: 'Automated Chassis Welder 21', lineBay: 'Line 01 · Bay A1', loggedHours: '3,410 hrs', nextService: '12 Dec 2026', overdue: false, status: 'Operational' },
  { id: 'PRS-008', name: 'Die-Cast Stamping Press 08', lineBay: 'Line 02 · Bay A6', loggedHours: '2,940 hrs', nextService: '19 Dec 2026', overdue: false, status: 'Standby' },
];

const INITIAL_BATCHES = [
  { id: 'BCH-884', sku: 'AX-400 Chassis Frame', line: 'Line 01', completed: 2730, target: 3000, status: 'On Track' },
  { id: 'BCH-885', sku: 'ST-220 Stamped Housing', line: 'Line 02', completed: 2520, target: 3000, status: 'On Track' },
  { id: 'BCH-886', sku: 'CM-90 Precision Rotor', line: 'Line 03', completed: 1740, target: 3000, status: 'Delayed' },
  { id: 'BCH-887', sku: 'FA-100 Drive Assembly', line: 'Line 04', completed: 2850, target: 3000, status: 'Completing' },
];

const INITIAL_WORK_ORDERS = [
  { id: 'WO-9102', asset: 'CNC Milling Unit 04', task: 'Spindle alignment & lubrication', tech: 'Devon Mercer', priority: 'Urgent', dueLabel: 'Spindle calibration overdue · 4h' },
  { id: 'WO-9105', asset: 'Hydraulic Press 02', task: '500-hour seal inspection', tech: 'Samira Haddad', priority: 'Scheduled', dueLabel: 'Seal inspection · 14:30' },
  { id: 'WO-9109', asset: 'Conveyor Belt B1', task: 'Drive belt tension adjustment', tech: 'Unassigned', priority: 'Routine', dueLabel: 'Tension check · Shift B' },
];

const INITIAL_INCIDENTS = [
  { id: 'INC-409', location: 'Bay B2 · Forklift Lane', shortTitle: 'INC-409 · Bay B2 Spill', summary: 'Coolant spill contained; floor barriers placed', shortDetail: 'Contained · Review pending', reporter: 'Hannah Lindqvist', status: 'Open' },
  { id: 'INC-408', location: 'Line 01 · Station 4', shortTitle: 'INC-408 · PPE Audit Note', summary: 'Missing ear protection noted during shift audit', shortDetail: 'Line 01 · Resolved 09:15', reporter: 'Marek Kowalski', status: 'Resolved' },
  { id: 'INC-407', location: 'Loading Dock 03', shortTitle: 'INC-407 · Dock Audit', summary: 'Pallet jack wheel lock inspection', shortDetail: 'Dock 03 · Resolved', reporter: 'Carlos Mendez', status: 'Resolved' },
];

const INITIAL_ALERTS = [
  { id: 'ALT-1', title: 'CNC-04 Spindle Inspection Due', meta: 'Maintenance · 14m ago' },
  { id: 'ALT-2', title: 'Bay B2 Forklift Lane Spill Logged', meta: 'Safety · 42m ago' },
  { id: 'ALT-3', title: 'Line 03 Material Queue Below Target', meta: 'Production · 1h ago' },
];

const INITIAL_ACTIVITIES = [
  { actor: 'M. Kowalski', action: 'finished #B-882', detail: 'Line 01 · 1,200 units verified', time: '12:40', highlight: false },
  { actor: 'R. Patel', action: 'assigned Shift B', detail: '318 operators confirmed', time: '11:55', highlight: false },
  { actor: 'D. Mercer', action: 'flagged CNC-04', detail: 'Work order WO-9102 created', time: '11:12', highlight: true },
  { actor: 'E. Vance', action: 'exported OEE', detail: 'Analytics · Executive summary', time: '10:05', highlight: false },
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
    email: 'elena.vance@vanguardops.io',
  });
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [rotations, setRotations] = useState(INITIAL_ROTATIONS);
  const [machines, setMachines] = useState(INITIAL_MACHINES);
  const [batches, setBatches] = useState(INITIAL_BATCHES);
  const [workOrders, setWorkOrders] = useState(INITIAL_WORK_ORDERS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const [settings, setSettings] = useState({
    plantName: 'Detroit North Assembly',
    facilityCode: 'PLT-01',
    dailyQuota: 12000,
    timezone: 'America/Detroit (EST)',
    escalateOverdueMaint: true,
    requireHandoffSignoff: true,
  });

  const addAlert = ({ category, summary }) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setAlerts((prev) => [{ id: `ALT-${Date.now()}`, title: summary, meta: `${category} · Just now` }, ...prev]);
    setActivities((prev) => [
      { actor: user.name.replace(/^(\w)\w+\s+/, '$1. '), action: `logged ${category.toLowerCase()}`, detail: summary, time, highlight: true },
      ...prev.slice(0, 5),
    ]);
  };

  const addEmployee = ({ name, department }) => {
    const nextNum = 1220 + employees.length;
    setEmployees((prev) => [
      {
        id: `EMP-${nextNum}`,
        name,
        role: department === 'Maintenance' ? 'Maintenance Technician' : department === 'Quality & Safety' ? 'Safety Specialist' : 'Floor Operator',
        department,
        shift: 'Shift A (06:00)',
        status: 'On Floor',
      },
      ...prev,
    ]);
  };

  const assignShift = ({ line, shiftBlock }) => {
    const key = shiftBlock.startsWith('Shift A') ? 'shiftA' : shiftBlock.startsWith('Shift B') ? 'shiftB' : 'shiftC';
    setRotations((prev) =>
      prev.map((row) =>
        row.line === line
          ? { ...row, [key]: row[key] + 1, status: 'Verified' }
          : row
      )
    );
  };

  const addMachine = ({ id, name }) => {
    setMachines((prev) => [
      {
        id: id.toUpperCase(),
        name,
        lineBay: 'Line 01 · Bay A3',
        loggedHours: '0 hrs',
        nextService: '26 Dec 2026',
        overdue: false,
        status: 'Operational',
      },
      ...prev,
    ]);
  };

  const addBatch = ({ id, target }) => {
    const numericTarget = Number(target) || 3000;
    setBatches((prev) => [
      {
        id: id.toUpperCase(),
        sku: 'Custom Production Run',
        line: 'Line 01',
        completed: 0,
        target: numericTarget,
        status: 'On Track',
      },
      ...prev,
    ]);
  };

  const addWorkOrder = ({ asset, task }) => {
    const cleanAsset = asset.includes('·') ? asset.split('·')[1].trim() : asset;
    const nextId = `WO-${9110 + workOrders.length}`;
    setWorkOrders((prev) => [
      {
        id: nextId,
        asset: cleanAsset,
        task,
        tech: 'Devon Mercer',
        priority: 'Scheduled',
        dueLabel: `${task} · Queued`,
      },
      ...prev,
    ]);
  };

  const addIncident = ({ location, severity, summary }) => {
    const nextId = `INC-${410 + incidents.length}`;
    setIncidents((prev) => [
      {
        id: nextId,
        location,
        shortTitle: `${nextId} · ${location}`,
        summary,
        shortDetail: `${severity} · Review pending`,
        reporter: user.name,
        status: 'Open',
      },
      ...prev,
    ]);
    setAlerts((prev) => [{ id: `ALT-${Date.now()}`, title: `${nextId}: ${summary}`, meta: 'Safety · Just now' }, ...prev]);
  };

  const generateReport = ({ reportType, dateRange }) => {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setReports((prev) => [
      {
        id: `RPT-${Date.now()}`,
        title: `${reportType} (${dateRange})`,
        meta: `Generated 27 Nov 2026 · ${time}`,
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

  const openMaintCount = workOrders.length;
  const openSafetyCount = incidents.filter((i) => i.status === 'Open').length;

  return (
    <FactoryContext.Provider
      value={{
        plants: PLANTS,
        selectedPlant,
        selectPlantByLabel,
        user,
        setUser,
        employees,
        addEmployee,
        rotations,
        assignShift,
        machines,
        addMachine,
        batches,
        addBatch,
        workOrders,
        addWorkOrder,
        incidents,
        addIncident,
        alerts,
        addAlert,
        activities,
        reports,
        generateReport,
        settings,
        saveSettings,
        openMaintCount,
        openSafetyCount,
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
