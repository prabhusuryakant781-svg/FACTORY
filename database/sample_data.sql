-- Vanguard Ops — Idempotent Demo Sample Data
-- Safe to run multiple times: uses INSERT IGNORE on unique codes so existing rows are preserved.

USE factory_management;

-- 10+ Sample Employees
INSERT IGNORE INTO employees (employee_code, full_name, department, designation, contact_number, shift, employment_status, present_today) VALUES
('EMP-1042', 'Marek Kowalski', 'Assembly', 'Lead Line Operator', '+1-313-555-0142', 'Shift A (06:00)', 'Active', 1),
('EMP-1108', 'Priya Nair', 'CNC Machining', 'CNC Specialist', '+1-313-555-0108', 'Shift A (06:00)', 'Active', 1),
('EMP-0894', 'Devon Mercer', 'Maintenance', 'Senior Millwright', '+1-313-555-0194', 'Shift A (06:00)', 'Active', 1),
('EMP-1219', 'Hannah Lindqvist', 'Quality & Safety', 'Safety Compliance Officer', '+1-313-555-0119', 'Shift B (14:00)', 'Active', 1),
('EMP-1240', 'Carlos Mendez', 'Assembly', 'Chassis Weld Technician', '+1-313-555-0140', 'Shift A (06:00)', 'Active', 1),
('EMP-1255', 'Rina Patel', 'Stamping', 'Shift B Supervisor', '+1-313-555-0155', 'Shift B (14:00)', 'Active', 1),
('EMP-1261', 'Samira Haddad', 'Maintenance', 'Controls Engineer', '+1-313-555-0161', 'Shift A (06:00)', 'Active', 1),
('EMP-1274', 'Tariq Al-Mansoor', 'CNC Machining', 'Shift C Supervisor', '+1-313-555-0174', 'Shift C (22:00)', 'Active', 0),
('EMP-1288', 'Claire Dubois', 'Quality & Safety', 'Quality Inspector', '+1-313-555-0188', 'Shift B (14:00)', 'On Leave', 0),
('EMP-1302', 'Kenji Takahashi', 'Stamping', 'Press Line Operator', '+1-313-555-0102', 'Shift A (06:00)', 'Active', 1);

-- 6+ Sample Machines
INSERT IGNORE INTO machines (machine_code, machine_name, machine_type, department, current_status, last_maintenance_date, logged_hours) VALUES
('MCH-014', 'Hydraulic Press Line A', 'Hydraulic Press', 'Stamping', 'Running', DATE_SUB(CURDATE(), INTERVAL 12 DAY), 4820),
('CNC-004', '5-Axis CNC Milling Unit 04', 'CNC Mill', 'CNC Machining', 'Under Maintenance', DATE_SUB(CURDATE(), INTERVAL 42 DAY), 6190),
('WLD-021', 'Automated Chassis Welder 21', 'Robotic Welder', 'Assembly', 'Running', DATE_SUB(CURDATE(), INTERVAL 7 DAY), 3410),
('PRS-008', 'Die-Cast Stamping Press 08', 'Stamping Press', 'Stamping', 'Idle', DATE_SUB(CURDATE(), INTERVAL 18 DAY), 2940),
('CNV-011', 'Final Assembly Conveyor B1', 'Assembly Conveyor', 'Assembly', 'Running', DATE_SUB(CURDATE(), INTERVAL 5 DAY), 5120),
('CNC-009', 'Precision Rotor Lathe 09', 'CNC Lathe', 'CNC Machining', 'Fault', DATE_SUB(CURDATE(), INTERVAL 29 DAY), 4380);

-- Production Records for the last 7 days
INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-878', 'AX-400 Chassis Frame', id, DATE_SUB(CURDATE(), INTERVAL 6 DAY), 2000, 1890, 24, 'Normal Shift A run'
FROM machines WHERE machine_code = 'WLD-021';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-879', 'ST-220 Stamped Housing', id, DATE_SUB(CURDATE(), INTERVAL 5 DAY), 2200, 2110, 18, 'High press throughput'
FROM machines WHERE machine_code = 'MCH-014';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-880', 'CM-90 Precision Rotor', id, DATE_SUB(CURDATE(), INTERVAL 4 DAY), 1800, 1690, 22, 'Tooling changeover mid-shift'
FROM machines WHERE machine_code = 'CNC-004';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-881', 'FA-100 Drive Assembly', id, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 2400, 2320, 15, 'On schedule'
FROM machines WHERE machine_code = 'CNV-011';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-882', 'AX-400 Chassis Frame', id, DATE_SUB(CURDATE(), INTERVAL 2 DAY), 2500, 2410, 19, 'Verified by QA'
FROM machines WHERE machine_code = 'WLD-021';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-883', 'ST-220 Stamped Housing', id, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 2600, 2490, 21, 'Shift A + B combined'
FROM machines WHERE machine_code = 'MCH-014';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-884', 'AX-400 Chassis Frame', id, CURDATE(), 3000, 2730, 14, 'Active Shift A batch'
FROM machines WHERE machine_code = 'WLD-021';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-885', 'ST-220 Stamped Housing', id, CURDATE(), 3000, 2520, 18, 'Active stamping run'
FROM machines WHERE machine_code = 'MCH-014';

INSERT IGNORE INTO production_records (batch_code, product_sku, machine_id, production_date, target_production, actual_production, scrap_count, notes)
SELECT 'BCH-886', 'FA-100 Drive Assembly', id, CURDATE(), 3000, 2850, 11, 'Final assembly line'
FROM machines WHERE machine_code = 'CNV-011';

-- 3+ Maintenance Requests with different statuses
INSERT IGNORE INTO maintenance_requests (request_code, machine_id, issue_description, assigned_technician, priority, status, requested_date, completed_date)
SELECT 'WO-9102', id, 'Spindle vibration and calibration drift beyond 0.02mm tolerance', 'Devon Mercer', 'High', 'In Progress', DATE_SUB(CURDATE(), INTERVAL 1 DAY), NULL
FROM machines WHERE machine_code = 'CNC-004';

INSERT IGNORE INTO maintenance_requests (request_code, machine_id, issue_description, assigned_technician, priority, status, requested_date, completed_date)
SELECT 'WO-9105', id, 'Coolant pressure sensor fault triggering emergency interlock', 'Samira Haddad', 'High', 'Pending', CURDATE(), NULL
FROM machines WHERE machine_code = 'CNC-009';

INSERT IGNORE INTO maintenance_requests (request_code, machine_id, issue_description, assigned_technician, priority, status, requested_date, completed_date)
SELECT 'WO-9098', id, '500-hour hydraulic seal inspection and pressure test', 'Devon Mercer', 'Medium', 'Completed', DATE_SUB(CURDATE(), INTERVAL 5 DAY), DATE_SUB(CURDATE(), INTERVAL 4 DAY)
FROM machines WHERE machine_code = 'MCH-014';

-- 3+ Safety Incidents with different priorities and statuses
INSERT IGNORE INTO safety_incidents (incident_code, title, description, location, priority, status, incident_date, reported_by) VALUES
('INC-409', 'Bay B2 Coolant Spill', 'Coolant leak from CNC-004 line contained with absorbent barriers; slip hazard signage placed.', 'Bay B2 · Forklift Lane', 'High', 'Open', CURDATE(), 'Hannah Lindqvist'),
('INC-408', 'Missing Hearing Protection During Audit', 'Two temporary operators observed without ear protection near stamping line during shift handover.', 'Line 02 · Station 4', 'Medium', 'Investigating', DATE_SUB(CURDATE(), INTERVAL 1 DAY), 'Marek Kowalski'),
('INC-407', 'Pallet Jack Wheel Lock Wear', 'Routine loading dock inspection flagged worn brake pad on pallet jack #4; unit swapped and repaired.', 'Loading Dock 03', 'Low', 'Resolved', DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'Carlos Mendez');
