-- ==============================================================================
-- Central Bank of India — Payment Aggregator & RFQ Portal (PAPG)
-- MySQL Employee Directory Schema & Master Seed Script
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS cbi_papg CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE cbi_papg;

-- 1. Create employees master table
CREATE TABLE IF NOT EXISTS employees (
    employee_id INT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    mobile_no VARCHAR(50),
    designation VARCHAR(255),
    grade VARCHAR(50),
    department VARCHAR(255),
    dept_cd VARCHAR(50),
    location_type VARCHAR(20) NOT NULL COMMENT 'CO, RO, ZO, BO, ADMIN',
    branch_id INT NOT NULL,
    branch_name VARCHAR(255) NOT NULL,
    region_id INT NOT NULL,
    region_name VARCHAR(255) NOT NULL,
    zone_id INT NOT NULL,
    zone_name VARCHAR(255) NOT NULL,
    is_active CHAR(1) DEFAULT 'Y',
    password_hash VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_emp_email (email),
    INDEX idx_emp_role (location_type),
    INDEX idx_emp_branch (branch_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Sample UAT staff entries matching backend/app/config/uat_users.json:
-- Two strictly isolated 1:1 hierarchies (West Zone/Mumbai & North Zone/Delhi) + CO

-- Central Office (All India Scope)
INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145538, 'Tarun Sharma', 'tarun.sharma@cbi.co.in', '9820011223',
    'Chief Manager', 'Scale-IV', 'Information Technology', 'CO08646',
    'CO', 1000, 'Central Office Mumbai', 100, 'Corporate Office', 0, 'Central Office', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

-- ── HIERARCHY 1: West Zone (1) -> Mumbai Region (10) -> Mumbai Main Branch (1001) ──
INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145539, 'Roshan Kulkarni', 'roshan.kulkarni@cbi.co.in', '9820022334',
    'Zonal Manager', 'Scale-V', 'Zonal Management', 'ZO001',
    'ZO', 1002, 'West Zonal Office', 10, 'Mumbai Region', 1, 'West Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145540, 'Rajesh Nair', 'rajesh.nair@cbi.co.in', '9820033445',
    'Regional Manager', 'Scale-IV', 'Regional Operations', 'RO001',
    'RO', 1003, 'Mumbai South Regional Office', 10, 'Mumbai Region', 1, 'West Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145541, 'Parvesh Verma', 'parvesh.verma@cbi.co.in', '9820044556',
    'Branch Manager', 'Scale-III', 'Retail Digital Banking', 'BO001',
    'BO', 1001, 'Mumbai Main Branch', 10, 'Mumbai Region', 1, 'West Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

-- ── HIERARCHY 2: North Zone (2) -> Delhi Region (20) -> Delhi Connaught Branch (2001) ──
INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145542, 'Sunita Rao', 'sunita.rao@cbi.co.in', '9820055667',
    'Zonal Manager', 'Scale-V', 'Zonal Management', 'ZO002',
    'ZO', 2002, 'North Zonal Office', 20, 'Delhi Region', 2, 'North Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145543, 'Amit Joshi', 'amit.joshi@cbi.co.in', '9820066778',
    'Regional Manager', 'Scale-IV', 'Regional Operations', 'RO002',
    'RO', 2003, 'Delhi Regional Office', 20, 'Delhi Region', 2, 'North Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    145544, 'Priya Deshmukh', 'priya.deshmukh@cbi.co.in', '9820077889',
    'Branch Manager', 'Scale-III', 'Retail Digital Banking', 'BO002',
    'BO', 2001, 'Delhi Connaught Branch', 20, 'Delhi Region', 2, 'North Zone', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), location_type=VALUES(location_type), branch_id=VALUES(branch_id), branch_name=VALUES(branch_name), region_id=VALUES(region_id), region_name=VALUES(region_name), zone_id=VALUES(zone_id), zone_name=VALUES(zone_name), is_active='Y';

-- Super Admin (CO)
INSERT INTO employees (
    employee_id, name, email, mobile_no, designation, grade, department, dept_cd,
    location_type, branch_id, branch_name, region_id, region_name, zone_id, zone_name, is_active
) VALUES (
    139822, 'Tushar Kasbe', 'tushar.kasbe@cbi.co.in', '9820013982',
    'Assistant General Manager', 'Scale-V', 'Digital Banking', 'CO08646',
    'CO', 2394, 'CENTRAL OFFICE', 1169, 'Central Office', 1109, 'Central Office', 'Y'
) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), is_active='Y';
