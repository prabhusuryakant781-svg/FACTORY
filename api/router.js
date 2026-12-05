const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TMP_STORE_PATH = path.join(os.tmpdir(), 'facinfo-store.json');

const ALLOWED_EMP_STATUSES = ['Active', 'On Leave', 'Inactive'];
const ALLOWED_MACHINE_STATUSES = ['Running', 'Idle', 'Under Maintenance', 'Fault'];
const ALLOWED_MAINT_STATUSES = ['Pending', 'In Progress', 'Completed'];
const ALLOWED_PRIORITIES = ['Low', 'Medium', 'High'];
const ALLOWED_SAFETY_STATUSES = ['Open', 'Investigating', 'Resolved'];

function todayIso(offsetDays = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

function formatShortDay(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(d).padStart(2, '0')} ${months[dt.getUTCMonth()]}`;
}

function formatTimeHHMM(isoTs) {
  const d = isoTs ? new Date(isoTs) : new Date();
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

function createInitialStore() {
  const now = new Date().toISOString();
  const employees = [
    { id: 1, employeeCode: 'EMP-1042', fullName: 'Marek Kowalski', department: 'Assembly', designation: 'Lead Line Operator', contactNumber: '+1-313-555-0142', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 2, employeeCode: 'EMP-1108', fullName: 'Priya Nair', department: 'CNC Machining', designation: 'CNC Specialist', contactNumber: '+1-313-555-0108', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 3, employeeCode: 'EMP-0894', fullName: 'Devon Mercer', department: 'Maintenance', designation: 'Senior Millwright', contactNumber: '+1-313-555-0194', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 4, employeeCode: 'EMP-1219', fullName: 'Hannah Lindqvist', department: 'Quality & Safety', designation: 'Safety Compliance Officer', contactNumber: '+1-313-555-0119', shift: 'Shift B (14:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 5, employeeCode: 'EMP-1240', fullName: 'Carlos Mendez', department: 'Assembly', designation: 'Chassis Weld Technician', contactNumber: '+1-313-555-0140', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 6, employeeCode: 'EMP-1255', fullName: 'Rina Patel', department: 'Stamping', designation: 'Shift B Supervisor', contactNumber: '+1-313-555-0155', shift: 'Shift B (14:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 7, employeeCode: 'EMP-1261', fullName: 'Samira Haddad', department: 'Maintenance', designation: 'Controls Engineer', contactNumber: '+1-313-555-0161', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
    { id: 8, employeeCode: 'EMP-1274', fullName: 'Tariq Al-Mansoor', department: 'CNC Machining', designation: 'Shift C Supervisor', contactNumber: '+1-313-555-0174', shift: 'Shift C (22:00)', employmentStatus: 'Active', presentToday: false, createdAt: now, updatedAt: now },
    { id: 9, employeeCode: 'EMP-1288', fullName: 'Claire Dubois', department: 'Quality & Safety', designation: 'Quality Inspector', contactNumber: '+1-313-555-0188', shift: 'Shift B (14:00)', employmentStatus: 'On Leave', presentToday: false, createdAt: now, updatedAt: now },
    { id: 10, employeeCode: 'EMP-1302', fullName: 'Kenji Takahashi', department: 'Stamping', designation: 'Press Line Operator', contactNumber: '+1-313-555-0102', shift: 'Shift A (06:00)', employmentStatus: 'Active', presentToday: true, createdAt: now, updatedAt: now },
  ];

  const machines = [
    { id: 1, machineCode: 'MCH-014', machineName: 'Hydraulic Press Line A', machineType: 'Hydraulic Press', department: 'Stamping', currentStatus: 'Running', lastMaintenanceDate: todayIso(-12), loggedHours: 4820, createdAt: now, updatedAt: now },
    { id: 2, machineCode: 'CNC-004', machineName: '5-Axis CNC Milling Unit 04', machineType: 'CNC Mill', department: 'CNC Machining', currentStatus: 'Under Maintenance', lastMaintenanceDate: todayIso(-42), loggedHours: 6190, createdAt: now, updatedAt: now },
    { id: 3, machineCode: 'WLD-021', machineName: 'Automated Chassis Welder 21', machineType: 'Robotic Welder', department: 'Assembly', currentStatus: 'Running', lastMaintenanceDate: todayIso(-7), loggedHours: 3410, createdAt: now, updatedAt: now },
    { id: 4, machineCode: 'PRS-008', machineName: 'Die-Cast Stamping Press 08', machineType: 'Stamping Press', department: 'Stamping', currentStatus: 'Idle', lastMaintenanceDate: todayIso(-18), loggedHours: 2940, createdAt: now, updatedAt: now },
    { id: 5, machineCode: 'CNV-011', machineName: 'Final Assembly Conveyor B1', machineType: 'Assembly Conveyor', department: 'Assembly', currentStatus: 'Running', lastMaintenanceDate: todayIso(-5), loggedHours: 5120, createdAt: now, updatedAt: now },
    { id: 6, machineCode: 'CNC-009', machineName: 'Precision Rotor Lathe 09', machineType: 'CNC Lathe', department: 'CNC Machining', currentStatus: 'Fault', lastMaintenanceDate: todayIso(-29), loggedHours: 4380, createdAt: now, updatedAt: now },
  ];

  const productionRecords = [
    { id: 1, batchCode: 'BCH-878', productSku: 'AX-400 Chassis Frame', machineId: 3, productionDate: todayIso(-6), targetProduction: 2000, actualProduction: 1890, scrapCount: 24, notes: 'Normal Shift A run', createdAt: now, updatedAt: now },
    { id: 2, batchCode: 'BCH-879', productSku: 'ST-220 Stamped Housing', machineId: 1, productionDate: todayIso(-5), targetProduction: 2200, actualProduction: 2110, scrapCount: 18, notes: 'High press throughput', createdAt: now, updatedAt: now },
    { id: 3, batchCode: 'BCH-880', productSku: 'CM-90 Precision Rotor', machineId: 2, productionDate: todayIso(-4), targetProduction: 1800, actualProduction: 1690, scrapCount: 22, notes: 'Tooling changeover mid-shift', createdAt: now, updatedAt: now },
    { id: 4, batchCode: 'BCH-881', productSku: 'FA-100 Drive Assembly', machineId: 5, productionDate: todayIso(-3), targetProduction: 2400, actualProduction: 2320, scrapCount: 15, notes: 'On schedule', createdAt: now, updatedAt: now },
    { id: 5, batchCode: 'BCH-882', productSku: 'AX-400 Chassis Frame', machineId: 3, productionDate: todayIso(-2), targetProduction: 2500, actualProduction: 2410, scrapCount: 19, notes: 'Verified by QA', createdAt: now, updatedAt: now },
    { id: 6, batchCode: 'BCH-883', productSku: 'ST-220 Stamped Housing', machineId: 1, productionDate: todayIso(-1), targetProduction: 2600, actualProduction: 2490, scrapCount: 21, notes: 'Shift A + B combined', createdAt: now, updatedAt: now },
    { id: 7, batchCode: 'BCH-884', productSku: 'AX-400 Chassis Frame', machineId: 3, productionDate: todayIso(0), targetProduction: 3000, actualProduction: 2730, scrapCount: 14, notes: 'Active Shift A batch', createdAt: now, updatedAt: now },
    { id: 8, batchCode: 'BCH-885', productSku: 'ST-220 Stamped Housing', machineId: 1, productionDate: todayIso(0), targetProduction: 3000, actualProduction: 2520, scrapCount: 18, notes: 'Active stamping run', createdAt: now, updatedAt: now },
    { id: 9, batchCode: 'BCH-886', productSku: 'FA-100 Drive Assembly', machineId: 5, productionDate: todayIso(0), targetProduction: 3000, actualProduction: 2850, scrapCount: 11, notes: 'Final assembly line', createdAt: now, updatedAt: now },
  ];

  const maintenanceRequests = [
    { id: 1, requestCode: 'WO-9102', machineId: 2, issueDescription: 'Spindle vibration and calibration drift beyond 0.02mm tolerance', assignedTechnician: 'Devon Mercer', priority: 'High', status: 'In Progress', requestedDate: todayIso(-1), completedDate: null, createdAt: now, updatedAt: now },
    { id: 2, requestCode: 'WO-9105', machineId: 6, issueDescription: 'Coolant pressure sensor fault triggering emergency interlock', assignedTechnician: 'Samira Haddad', priority: 'High', status: 'Pending', requestedDate: todayIso(0), completedDate: null, createdAt: now, updatedAt: now },
    { id: 3, requestCode: 'WO-9098', machineId: 1, issueDescription: '500-hour hydraulic seal inspection and pressure test', assignedTechnician: 'Devon Mercer', priority: 'Medium', status: 'Completed', requestedDate: todayIso(-5), completedDate: todayIso(-4), createdAt: now, updatedAt: now },
  ];

  const safetyIncidents = [
    { id: 1, incidentCode: 'INC-409', title: 'Bay B2 Coolant Spill', description: 'Coolant leak from CNC-004 line contained with absorbent barriers; slip hazard signage placed.', location: 'Bay B2 · Forklift Lane', priority: 'High', status: 'Open', incidentDate: todayIso(0), reportedBy: 'Hannah Lindqvist', createdAt: now, updatedAt: now },
    { id: 2, incidentCode: 'INC-408', title: 'Missing Hearing Protection During Audit', description: 'Two temporary operators observed without ear protection near stamping line during shift handover.', location: 'Line 02 · Station 4', priority: 'Medium', status: 'Investigating', incidentDate: todayIso(-1), reportedBy: 'Marek Kowalski', createdAt: now, updatedAt: now },
    { id: 3, incidentCode: 'INC-407', title: 'Pallet Jack Wheel Lock Wear', description: 'Routine loading dock inspection flagged worn brake pad on pallet jack #4; unit swapped and repaired.', location: 'Loading Dock 03', priority: 'Low', status: 'Resolved', incidentDate: todayIso(-3), reportedBy: 'Carlos Mendez', createdAt: now, updatedAt: now },
  ];

  return {
    nextIds: { employee: 11, machine: 7, production: 10, maintenance: 4, safety: 4 },
    employees,
    machines,
    productionRecords,
    maintenanceRequests,
    safetyIncidents,
  };
}

async function kvGet(key) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const r = await fetch(`${url.replace(/\/$/, '')}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return null;
  const j = await r.json();
  if (!j || !j.result) return null;
  return typeof j.result === 'string' ? JSON.parse(j.result) : j.result;
}

async function kvSet(key, value) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;
  await fetch(`${url.replace(/\/$/, '')}/set/${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(JSON.stringify(value)),
  }).catch(() => {});
}

async function loadStore() {
  const remote = await kvGet('facinfo:store').catch(() => null);
  if (remote && remote.employees) {
    globalThis.__facinfoStore = remote;
    return remote;
  }
  if (globalThis.__facinfoStore) {
    return globalThis.__facinfoStore;
  }
  try {
    if (fs.existsSync(TMP_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_STORE_PATH, 'utf8'));
      if (parsed && parsed.employees) {
        globalThis.__facinfoStore = parsed;
        return parsed;
      }
    }
  } catch {
    // ignore corrupt tmp cache and re-seed
  }
  const seeded = createInitialStore();
  await saveStore(seeded);
  return seeded;
}

async function saveStore(store) {
  globalThis.__facinfoStore = store;
  try {
    fs.writeFileSync(TMP_STORE_PATH, JSON.stringify(store), 'utf8');
  } catch {
    // ignore fs write error in read-only environments
  }
  await kvSet('facinfo:store', store);
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (status === 204) {
    res.end();
    return;
  }
  res.end(JSON.stringify(payload));
}

function sendError(res, status, message) {
  sendJson(res, status, {
    timestamp: new Date().toISOString(),
    status,
    error: status === 400 ? 'Bad Request' : status === 404 ? 'Not Found' : status === 409 ? 'Conflict' : 'Internal Server Error',
    message,
  });
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function calcCompletion(actual, target) {
  if (!target || target <= 0 || actual == null) return 0;
  return Math.round(((actual * 100.0) / target) * 10) / 10;
}

function hydrateProduction(store, rec) {
  const machine = store.machines.find((m) => m.id === rec.machineId) || null;
  return {
    ...rec,
    machine,
    completionPercentage: calcCompletion(rec.actualProduction, rec.targetProduction),
  };
}

function hydrateMaintenance(store, reqItem) {
  const machine = store.machines.find((m) => m.id === reqItem.machineId) || null;
  return {
    ...reqItem,
    machine,
  };
}

function syncMachineStatus(store, machineId) {
  const machine = store.machines.find((m) => m.id === machineId);
  if (!machine) return;
  const hasOpenMaint = store.maintenanceRequests.some(
    (r) => r.machineId === machineId && r.status.toLowerCase() !== 'completed'
  );
  if (hasOpenMaint) {
    machine.currentStatus = 'Under Maintenance';
    machine.updatedAt = new Date().toISOString();
  } else if (machine.currentStatus.toLowerCase() === 'under maintenance') {
    machine.currentStatus = 'Running';
    machine.updatedAt = new Date().toISOString();
  }
}

function normalizeAllowed(value, allowed, fallback, label) {
  if (!value || !String(value).trim()) return fallback;
  const trimmed = String(value).trim();
  const match = allowed.find((a) => a.toLowerCase() === trimmed.toLowerCase());
  if (!match) {
    throw { status: 400, message: `Invalid ${label} '${trimmed}'. Allowed: ${allowed.join(', ')}.` };
  }
  return match;
}

function buildDashboard(store) {
  const today = todayIso(0);
  const totalEmployees = store.employees.length;
  const presentEmployees = store.employees.filter((e) => Boolean(e.presentToday)).length;

  const totalMachines = store.machines.length;
  const runningMachines = store.machines.filter((m) => m.currentStatus === 'Running').length;
  const idleMachines = store.machines.filter((m) => m.currentStatus === 'Idle').length;
  const underMaintenanceMachines = store.machines.filter((m) => m.currentStatus === 'Under Maintenance').length;
  const faultMachines = store.machines.filter((m) => m.currentStatus === 'Fault').length;

  const todayRecords = store.productionRecords.filter((r) => r.productionDate === today);
  const totalProductionToday = todayRecords.reduce((s, r) => s + (r.actualProduction || 0), 0);
  const dailyProductionTarget = todayRecords.reduce((s, r) => s + (r.targetProduction || 0), 0);
  const productionCompletionPercentage = calcCompletion(totalProductionToday, dailyProductionTarget);

  const allMaint = [...store.maintenanceRequests].sort((a, b) =>
    b.requestedDate.localeCompare(a.requestedDate) || b.id - a.id
  );
  const pendingMaint = allMaint
    .filter((m) => m.status.toLowerCase() !== 'completed')
    .map((m) => hydrateMaintenance(store, m));

  const unresolvedSafety = [...store.safetyIncidents]
    .filter((s) => s.status.toLowerCase() !== 'resolved')
    .sort((a, b) => b.incidentDate.localeCompare(a.incidentDate) || b.id - a.id);

  const productionChart = [];
  for (let offset = -6; offset <= 0; offset++) {
    const date = todayIso(offset);
    const dayRecs = store.productionRecords.filter((r) => r.productionDate === date);
    const target = dayRecs.reduce((s, r) => s + (r.targetProduction || 0), 0);
    const actual = dayRecs.reduce((s, r) => s + (r.actualProduction || 0), 0);
    productionChart.push({
      date,
      label: formatShortDay(date),
      target,
      actual,
      completionPercentage: calcCompletion(actual, target),
    });
  }

  const machineStatusOverview = [
    { status: 'Running', count: runningMachines, percentage: calcCompletion(runningMachines, totalMachines) },
    { status: 'Idle', count: idleMachines, percentage: calcCompletion(idleMachines, totalMachines) },
    { status: 'Under Maintenance', count: underMaintenanceMachines, percentage: calcCompletion(underMaintenanceMachines, totalMachines) },
    { status: 'Fault', count: faultMachines, percentage: calcCompletion(faultMachines, totalMachines) },
  ];

  const activities = [];
  for (const pr of [...store.productionRecords].sort((a, b) => b.id - a.id).slice(0, 4)) {
    const m = store.machines.find((x) => x.id === pr.machineId);
    activities.push({
      ts: pr.updatedAt,
      actor: m ? m.machineCode : 'LINE',
      action: `logged ${pr.batchCode}`,
      detail: `${pr.actualProduction} / ${pr.targetProduction} units (${calcCompletion(pr.actualProduction, pr.targetProduction)}%)`,
      time: formatTimeHHMM(pr.updatedAt),
      highlight: false,
    });
  }
  for (const mr of allMaint.slice(0, 4)) {
    const m = store.machines.find((x) => x.id === mr.machineId);
    activities.push({
      ts: mr.updatedAt,
      actor: mr.assignedTechnician,
      action: `marked ${mr.requestCode} ${mr.status}`,
      detail: `${m ? m.machineCode : 'MCH'} · ${mr.issueDescription}`,
      time: formatTimeHHMM(mr.updatedAt),
      highlight: mr.status !== 'Completed',
    });
  }
  for (const si of [...store.safetyIncidents].sort((a, b) => b.id - a.id).slice(0, 4)) {
    activities.push({
      ts: si.updatedAt,
      actor: si.reportedBy,
      action: `reported ${si.incidentCode}`,
      detail: `${si.title} · ${si.status}`,
      time: formatTimeHHMM(si.updatedAt),
      highlight: si.status !== 'Resolved',
    });
  }
  for (const emp of [...store.employees].sort((a, b) => b.id - a.id).slice(0, 3)) {
    activities.push({
      ts: emp.updatedAt,
      actor: emp.fullName,
      action: `updated roster (${emp.employeeCode})`,
      detail: `${emp.department} · ${emp.employmentStatus}`,
      time: formatTimeHHMM(emp.updatedAt),
      highlight: false,
    });
  }

  activities.sort((a, b) => (b.ts || '').localeCompare(a.ts || ''));

  return {
    totalEmployees,
    presentEmployees,
    totalMachines,
    runningMachines,
    idleMachines,
    underMaintenanceMachines,
    faultMachines,
    totalProductionToday,
    dailyProductionTarget,
    productionCompletionPercentage,
    pendingMaintenanceRequests: pendingMaint.length,
    openSafetyIncidents: unresolvedSafety.length,
    productionChart,
    machineStatusOverview,
    pendingMaintenanceList: pendingMaint,
    unresolvedSafetyIncidents: unresolvedSafety,
    recentActivities: activities.slice(0, 6).map(({ ts, ...item }) => item),
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  try {
    const parsedUrl = new URL(req.url || '/', 'http://localhost');
    const query = Object.fromEntries(parsedUrl.searchParams.entries());
    const rawPath = query.__path !== undefined
      ? query.__path
      : parsedUrl.pathname.replace(/^\/api\/?/, '');
    const segments = rawPath.split('/').filter(Boolean);
    const resource = segments[0] || '';
    const idParam = segments[1] ? Number(segments[1]) : null;

    const store = await loadStore();
    const now = new Date().toISOString();

    if (resource === 'dashboard' && req.method === 'GET') {
      return sendJson(res, 200, buildDashboard(store));
    }

    if (resource === 'employees') {
      if (req.method === 'GET') {
        const q = (query.search || '').trim().toLowerCase();
        const dept = (query.department || 'all').trim();
        const list = [...store.employees]
          .sort((a, b) => b.id - a.id)
          .filter((e) => !q ||
            e.employeeCode.toLowerCase().includes(q) ||
            e.fullName.toLowerCase().includes(q) ||
            e.designation.toLowerCase().includes(q) ||
            e.department.toLowerCase().includes(q))
          .filter((e) => !dept || dept.toLowerCase() === 'all' || e.department.toLowerCase() === dept.toLowerCase());
        return sendJson(res, 200, list);
      }

      if (req.method === 'POST') {
        const body = await readBody(req);
        const code = String(body.employeeCode || '').trim().toUpperCase();
        const fullName = String(body.fullName || '').trim();
        const department = String(body.department || '').trim();
        const designation = String(body.designation || '').trim();
        const contactNumber = String(body.contactNumber || '').trim();
        const shift = String(body.shift || '').trim();

        if (!code || !fullName || !department || !designation || !contactNumber || !shift) {
          return sendError(res, 400, 'Employee ID, full name, department, designation, contact number, and shift are required.');
        }
        if (store.employees.some((e) => e.employeeCode.toLowerCase() === code.toLowerCase())) {
          return sendError(res, 409, `Employee ID '${code}' already exists. Please use a unique Employee ID.`);
        }
        const status = normalizeAllowed(body.employmentStatus, ALLOWED_EMP_STATUSES, 'Active', 'employment status');
        const presentToday = status.toLowerCase() !== 'active'
          ? false
          : body.presentToday === undefined ? true : Boolean(body.presentToday);

        const created = {
          id: store.nextIds.employee++,
          employeeCode: code,
          fullName,
          department,
          designation,
          contactNumber,
          shift,
          employmentStatus: status,
          presentToday,
          createdAt: now,
          updatedAt: now,
        };
        store.employees.push(created);
        await saveStore(store);
        return sendJson(res, 201, created);
      }

      if (req.method === 'PUT' && idParam) {
        const existing = store.employees.find((e) => e.id === idParam);
        if (!existing) return sendError(res, 404, `Employee not found with id ${idParam}`);
        const body = await readBody(req);
        const code = String(body.employeeCode || '').trim().toUpperCase();
        const fullName = String(body.fullName || '').trim();
        const department = String(body.department || '').trim();
        const designation = String(body.designation || '').trim();
        const contactNumber = String(body.contactNumber || '').trim();
        const shift = String(body.shift || '').trim();

        if (!code || !fullName || !department || !designation || !contactNumber || !shift) {
          return sendError(res, 400, 'All required employee fields must be filled.');
        }
        if (store.employees.some((e) => e.id !== idParam && e.employeeCode.toLowerCase() === code.toLowerCase())) {
          return sendError(res, 409, `Employee ID '${code}' is already assigned to another employee.`);
        }
        const status = normalizeAllowed(body.employmentStatus, ALLOWED_EMP_STATUSES, existing.employmentStatus, 'employment status');
        existing.employeeCode = code;
        existing.fullName = fullName;
        existing.department = department;
        existing.designation = designation;
        existing.contactNumber = contactNumber;
        existing.shift = shift;
        existing.employmentStatus = status;
        existing.presentToday = status.toLowerCase() !== 'active'
          ? false
          : body.presentToday !== undefined ? Boolean(body.presentToday) : existing.presentToday;
        existing.updatedAt = now;
        await saveStore(store);
        return sendJson(res, 200, existing);
      }

      if (req.method === 'DELETE' && idParam) {
        const idx = store.employees.findIndex((e) => e.id === idParam);
        if (idx === -1) return sendError(res, 404, `Employee not found with id ${idParam}`);
        store.employees.splice(idx, 1);
        await saveStore(store);
        return sendJson(res, 204, null);
      }
    }

    if (resource === 'machines') {
      if (req.method === 'GET' && idParam) {
        const found = store.machines.find((m) => m.id === idParam);
        if (!found) return sendError(res, 404, `Machine not found with id ${idParam}`);
        return sendJson(res, 200, found);
      }
      if (req.method === 'GET') {
        const filter = (query.status || 'all').trim();
        const list = [...store.machines]
          .sort((a, b) => b.id - a.id)
          .filter((m) => !filter || filter.toLowerCase() === 'all' || m.currentStatus.toLowerCase() === filter.toLowerCase());
        return sendJson(res, 200, list);
      }
      if (req.method === 'POST') {
        const body = await readBody(req);
        const code = String(body.machineCode || '').trim().toUpperCase();
        const machineName = String(body.machineName || '').trim();
        const machineType = String(body.machineType || '').trim();
        const department = String(body.department || '').trim();
        if (!code || !machineName || !machineType || !department) {
          return sendError(res, 400, 'Machine ID, name, type, and department are required.');
        }
        if (store.machines.some((m) => m.machineCode.toLowerCase() === code.toLowerCase())) {
          return sendError(res, 409, `Machine ID '${code}' already exists. Please enter a unique Machine ID.`);
        }
        const status = normalizeAllowed(body.currentStatus, ALLOWED_MACHINE_STATUSES, 'Running', 'machine status');
        const created = {
          id: store.nextIds.machine++,
          machineCode: code,
          machineName,
          machineType,
          department,
          currentStatus: status,
          lastMaintenanceDate: body.lastMaintenanceDate || null,
          loggedHours: Number(body.loggedHours) || 0,
          createdAt: now,
          updatedAt: now,
        };
        store.machines.push(created);
        await saveStore(store);
        return sendJson(res, 201, created);
      }
      if (req.method === 'PUT' && idParam) {
        const existing = store.machines.find((m) => m.id === idParam);
        if (!existing) return sendError(res, 404, `Machine not found with id ${idParam}`);
        const body = await readBody(req);
        const code = String(body.machineCode || '').trim().toUpperCase();
        const machineName = String(body.machineName || '').trim();
        const machineType = String(body.machineType || '').trim();
        const department = String(body.department || '').trim();
        if (!code || !machineName || !machineType || !department) {
          return sendError(res, 400, 'Machine ID, name, type, and department are required.');
        }
        if (store.machines.some((m) => m.id !== idParam && m.machineCode.toLowerCase() === code.toLowerCase())) {
          return sendError(res, 409, `Machine ID '${code}' is already assigned to another machine.`);
        }
        existing.machineCode = code;
        existing.machineName = machineName;
        existing.machineType = machineType;
        existing.department = department;
        existing.currentStatus = normalizeAllowed(body.currentStatus, ALLOWED_MACHINE_STATUSES, existing.currentStatus, 'machine status');
        existing.lastMaintenanceDate = body.lastMaintenanceDate || null;
        if (body.loggedHours !== undefined) existing.loggedHours = Number(body.loggedHours) || 0;
        existing.updatedAt = now;
        await saveStore(store);
        return sendJson(res, 200, existing);
      }
      if (req.method === 'DELETE' && idParam) {
        const idx = store.machines.findIndex((m) => m.id === idParam);
        if (idx === -1) return sendError(res, 404, `Machine not found with id ${idParam}`);
        const machine = store.machines[idx];
        const hasRefs =
          store.productionRecords.some((r) => r.machineId === idParam) ||
          store.maintenanceRequests.some((r) => r.machineId === idParam);
        if (hasRefs) {
          return sendError(res, 409, `Cannot delete machine '${machine.machineCode}' because it has linked production or maintenance history.`);
        }
        store.machines.splice(idx, 1);
        await saveStore(store);
        return sendJson(res, 204, null);
      }
    }

    if (resource === 'production') {
      if (req.method === 'GET') {
        const list = [...store.productionRecords]
          .sort((a, b) => b.productionDate.localeCompare(a.productionDate) || b.id - a.id)
          .map((r) => hydrateProduction(store, r));
        return sendJson(res, 200, list);
      }
      if (req.method === 'POST') {
        const body = await readBody(req);
        const machineId = Number(body.machineId);
        const machine = store.machines.find((m) => m.id === machineId);
        if (!machine) return sendError(res, 404, `Selected machine not found (id=${body.machineId}).`);
        const productSku = String(body.productSku || '').trim();
        const productionDate = String(body.productionDate || '').trim();
        const targetProduction = Number(body.targetProduction);
        const actualProduction = Number(body.actualProduction);
        if (!productSku || !productionDate || !Number.isFinite(targetProduction) || targetProduction < 1 || !Number.isFinite(actualProduction) || actualProduction < 0) {
          return sendError(res, 400, 'Valid product SKU, date, target (>=1), and actual production (>=0) are required.');
        }
        let batchCode = body.batchCode ? String(body.batchCode).trim().toUpperCase() : '';
        if (!batchCode) {
          let seq = 887 + store.productionRecords.length;
          batchCode = `BCH-${seq}`;
          while (store.productionRecords.some((r) => r.batchCode.toLowerCase() === batchCode.toLowerCase())) {
            seq++;
            batchCode = `BCH-${seq}`;
          }
        } else if (store.productionRecords.some((r) => r.batchCode.toLowerCase() === batchCode.toLowerCase())) {
          return sendError(res, 409, `Batch code '${batchCode}' already exists.`);
        }
        const created = {
          id: store.nextIds.production++,
          batchCode,
          productSku,
          machineId,
          productionDate,
          targetProduction,
          actualProduction,
          scrapCount: Number(body.scrapCount) || 0,
          notes: body.notes ? String(body.notes).trim() : null,
          createdAt: now,
          updatedAt: now,
        };
        store.productionRecords.push(created);
        await saveStore(store);
        return sendJson(res, 201, hydrateProduction(store, created));
      }
    }

    if (resource === 'maintenance') {
      if (req.method === 'GET') {
        const list = [...store.maintenanceRequests]
          .sort((a, b) => b.requestedDate.localeCompare(a.requestedDate) || b.id - a.id)
          .map((r) => hydrateMaintenance(store, r));
        return sendJson(res, 200, list);
      }
      if (req.method === 'POST') {
        const body = await readBody(req);
        const machineId = Number(body.machineId);
        const machine = store.machines.find((m) => m.id === machineId);
        if (!machine) return sendError(res, 404, `Machine not found with id ${body.machineId}`);
        const issueDescription = String(body.issueDescription || '').trim();
        const assignedTechnician = String(body.assignedTechnician || '').trim();
        if (!issueDescription || !assignedTechnician) {
          return sendError(res, 400, 'Issue description and assigned technician are required.');
        }
        let requestCode = body.requestCode ? String(body.requestCode).trim().toUpperCase() : '';
        if (!requestCode) {
          let seq = 9106 + store.maintenanceRequests.length;
          requestCode = `WO-${seq}`;
          while (store.maintenanceRequests.some((r) => r.requestCode.toLowerCase() === requestCode.toLowerCase())) {
            seq++;
            requestCode = `WO-${seq}`;
          }
        } else if (store.maintenanceRequests.some((r) => r.requestCode.toLowerCase() === requestCode.toLowerCase())) {
          return sendError(res, 409, `Maintenance request code '${requestCode}' already exists.`);
        }
        const status = normalizeAllowed(body.status, ALLOWED_MAINT_STATUSES, 'Pending', 'maintenance status');
        const priority = normalizeAllowed(body.priority, ALLOWED_PRIORITIES, 'Medium', 'priority');
        const created = {
          id: store.nextIds.maintenance++,
          requestCode,
          machineId,
          issueDescription,
          assignedTechnician,
          priority,
          status,
          requestedDate: body.requestedDate || todayIso(0),
          completedDate: status === 'Completed' ? todayIso(0) : null,
          createdAt: now,
          updatedAt: now,
        };
        store.maintenanceRequests.push(created);
        syncMachineStatus(store, machineId);
        await saveStore(store);
        return sendJson(res, 201, hydrateMaintenance(store, created));
      }
      if (req.method === 'PUT' && idParam) {
        const existing = store.maintenanceRequests.find((r) => r.id === idParam);
        if (!existing) return sendError(res, 404, `Maintenance request not found with id ${idParam}`);
        const body = await readBody(req);
        if (body.issueDescription && String(body.issueDescription).trim()) {
          existing.issueDescription = String(body.issueDescription).trim();
        }
        if (body.assignedTechnician && String(body.assignedTechnician).trim()) {
          existing.assignedTechnician = String(body.assignedTechnician).trim();
        }
        if (body.priority && String(body.priority).trim()) {
          existing.priority = normalizeAllowed(body.priority, ALLOWED_PRIORITIES, existing.priority, 'priority');
        }
        if (body.status && String(body.status).trim()) {
          const nextStatus = normalizeAllowed(body.status, ALLOWED_MAINT_STATUSES, existing.status, 'maintenance status');
          existing.status = nextStatus;
          if (nextStatus === 'Completed') {
            existing.completedDate = todayIso(0);
            const machine = store.machines.find((m) => m.id === existing.machineId);
            if (machine) machine.lastMaintenanceDate = todayIso(0);
          } else {
            existing.completedDate = null;
          }
        }
        existing.updatedAt = now;
        syncMachineStatus(store, existing.machineId);
        await saveStore(store);
        return sendJson(res, 200, hydrateMaintenance(store, existing));
      }
    }

    if (resource === 'safety') {
      if (req.method === 'GET') {
        const list = [...store.safetyIncidents].sort(
          (a, b) => b.incidentDate.localeCompare(a.incidentDate) || b.id - a.id
        );
        return sendJson(res, 200, list);
      }
      if (req.method === 'POST') {
        const body = await readBody(req);
        const title = String(body.title || '').trim();
        const description = String(body.description || '').trim();
        const location = String(body.location || '').trim();
        const reportedBy = String(body.reportedBy || '').trim();
        const incidentDate = body.incidentDate || todayIso(0);
        if (!title || !description || !location || !reportedBy) {
          return sendError(res, 400, 'Title, description, location, and reporter name are required.');
        }
        let incidentCode = body.incidentCode ? String(body.incidentCode).trim().toUpperCase() : '';
        if (!incidentCode) {
          let seq = 410 + store.safetyIncidents.length;
          incidentCode = `INC-${seq}`;
          while (store.safetyIncidents.some((s) => s.incidentCode.toLowerCase() === incidentCode.toLowerCase())) {
            seq++;
            incidentCode = `INC-${seq}`;
          }
        } else if (store.safetyIncidents.some((s) => s.incidentCode.toLowerCase() === incidentCode.toLowerCase())) {
          return sendError(res, 409, `Incident code '${incidentCode}' already exists.`);
        }
        const priority = normalizeAllowed(body.priority, ALLOWED_PRIORITIES, 'Medium', 'priority');
        const status = normalizeAllowed(body.status, ALLOWED_SAFETY_STATUSES, 'Open', 'safety status');
        const created = {
          id: store.nextIds.safety++,
          incidentCode,
          title,
          description,
          location,
          priority,
          status,
          incidentDate,
          reportedBy,
          createdAt: now,
          updatedAt: now,
        };
        store.safetyIncidents.push(created);
        await saveStore(store);
        return sendJson(res, 201, created);
      }
      if (req.method === 'PUT' && idParam) {
        const existing = store.safetyIncidents.find((s) => s.id === idParam);
        if (!existing) return sendError(res, 404, `Safety incident not found with id ${idParam}`);
        const body = await readBody(req);
        if (body.title && String(body.title).trim()) existing.title = String(body.title).trim();
        if (body.description && String(body.description).trim()) existing.description = String(body.description).trim();
        if (body.location && String(body.location).trim()) existing.location = String(body.location).trim();
        if (body.priority && String(body.priority).trim()) {
          existing.priority = normalizeAllowed(body.priority, ALLOWED_PRIORITIES, existing.priority, 'priority');
        }
        if (body.status && String(body.status).trim()) {
          existing.status = normalizeAllowed(body.status, ALLOWED_SAFETY_STATUSES, existing.status, 'safety status');
        }
        existing.updatedAt = now;
        await saveStore(store);
        return sendJson(res, 200, existing);
      }
    }

    return sendError(res, 404, `API route not found: ${req.method} /api/${segments.join('/')}`);
  } catch (err) {
    if (err && err.status) {
      return sendError(res, err.status, err.message);
    }
    return sendError(res, 500, err && err.message ? err.message : 'Internal server error');
  }
};
