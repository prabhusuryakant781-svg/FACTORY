-- Vanguard Ops — Factory Management System Database Schema
-- Compatible with MySQL 8.0+
-- Safe to run multiple times: does not drop or truncate existing tables.

CREATE DATABASE IF NOT EXISTS factory_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE factory_management;

CREATE TABLE IF NOT EXISTS employees (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_code VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  department VARCHAR(80) NOT NULL,
  designation VARCHAR(80) NOT NULL,
  contact_number VARCHAR(32) NOT NULL,
  shift VARCHAR(40) NOT NULL,
  employment_status VARCHAR(32) NOT NULL DEFAULT 'Active',
  present_today TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_employees_code UNIQUE (employee_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS machines (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  machine_code VARCHAR(32) NOT NULL,
  machine_name VARCHAR(120) NOT NULL,
  machine_type VARCHAR(80) NOT NULL,
  department VARCHAR(80) NOT NULL,
  current_status VARCHAR(32) NOT NULL DEFAULT 'Running',
  last_maintenance_date DATE NULL,
  logged_hours INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_machines_code UNIQUE (machine_code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS production_records (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  batch_code VARCHAR(32) NOT NULL,
  product_sku VARCHAR(120) NOT NULL,
  machine_id BIGINT NOT NULL,
  production_date DATE NOT NULL,
  target_production INT NOT NULL,
  actual_production INT NOT NULL,
  scrap_count INT NOT NULL DEFAULT 0,
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_production_batch_code UNIQUE (batch_code),
  CONSTRAINT fk_production_machine FOREIGN KEY (machine_id)
    REFERENCES machines (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS maintenance_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  request_code VARCHAR(32) NOT NULL,
  machine_id BIGINT NOT NULL,
  issue_description VARCHAR(500) NOT NULL,
  assigned_technician VARCHAR(120) NOT NULL,
  priority VARCHAR(32) NOT NULL DEFAULT 'Medium',
  status VARCHAR(32) NOT NULL DEFAULT 'Pending',
  requested_date DATE NOT NULL,
  completed_date DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_maintenance_request_code UNIQUE (request_code),
  CONSTRAINT fk_maintenance_machine FOREIGN KEY (machine_id)
    REFERENCES machines (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS safety_incidents (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  incident_code VARCHAR(32) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(120) NOT NULL,
  priority VARCHAR(24) NOT NULL DEFAULT 'Medium',
  status VARCHAR(24) NOT NULL DEFAULT 'Open',
  incident_date DATE NOT NULL,
  reported_by VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_safety_incident_code UNIQUE (incident_code)
) ENGINE=InnoDB;
