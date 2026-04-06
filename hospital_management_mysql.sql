-- ============================================================
--  Hospital Management System — MySQL
--  Converted from Oracle SQL (DA-2, BCSE302L)
--  Submitted By: Ghodake Naman Nitin (24BCE5051)
--               Akshit Madathil (24BCE5304)
--               Devansh Arora (24BCE5331)
-- ============================================================

-- Drop and recreate the database (clean slate)
DROP DATABASE IF EXISTS hospital_management;
CREATE DATABASE hospital_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_management;

-- ============================================================
-- PART 1: CREATE TABLES
-- ============================================================

-- 1.1 DEPARTMENT
CREATE TABLE DEPARTMENT (
    DepartmentID    INT PRIMARY KEY,
    DepartmentName  VARCHAR(100) UNIQUE NOT NULL,
    Location        VARCHAR(100) NOT NULL
);

-- 1.2 DOCTOR
CREATE TABLE DOCTOR (
    Doctor_ID       INT PRIMARY KEY,
    FirstName       VARCHAR(50)  NOT NULL,
    LastName        VARCHAR(50)  NOT NULL,
    Specialization  VARCHAR(100) NOT NULL,
    Phone           VARCHAR(15)  UNIQUE NOT NULL,
    Department_ID   INT          NOT NULL,
    CONSTRAINT fk_doctor_department
        FOREIGN KEY (Department_ID) REFERENCES DEPARTMENT(DepartmentID)
);

-- 1.3 PATIENT
CREATE TABLE PATIENT (
    Patient_ID  INT PRIMARY KEY,
    FirstName   VARCHAR(50)  NOT NULL,
    LastName    VARCHAR(50)  NOT NULL,
    DOB         DATE         NOT NULL,
    Gender      CHAR(1)      NOT NULL CHECK (Gender IN ('M', 'F')),
    Address     VARCHAR(100)
);

-- 1.4 APPOINTMENT
CREATE TABLE APPOINTMENT (
    Appointment_ID  INT PRIMARY KEY,
    Patient_ID      INT          NOT NULL,
    Doctor_ID       INT          NOT NULL,
    ApptDate        DATE         NOT NULL,
    ApptTime        VARCHAR(10)  NOT NULL,
    CONSTRAINT fk_appointment_patient
        FOREIGN KEY (Patient_ID) REFERENCES PATIENT(Patient_ID),
    CONSTRAINT fk_appointment_doctor
        FOREIGN KEY (Doctor_ID)  REFERENCES DOCTOR(Doctor_ID)
);

-- 1.5 MEDICAL_RECORD
CREATE TABLE MEDICAL_RECORD (
    Record_ID       INT PRIMARY KEY,
    Appointment_ID  INT          NOT NULL,
    Diagnosis       VARCHAR(200) NOT NULL,
    Treatment       VARCHAR(200),
    Prescription    VARCHAR(200),
    CONSTRAINT fk_record_appointment
        FOREIGN KEY (Appointment_ID) REFERENCES APPOINTMENT(Appointment_ID)
);

-- 1.6 BILL
CREATE TABLE BILL (
    Bill_ID         INT PRIMARY KEY,
    Record_ID       INT            NOT NULL,
    BillDate        DATE           NOT NULL,
    TotalAmount     DECIMAL(10, 2) NOT NULL,
    PaymentStatus   VARCHAR(10)    NOT NULL CHECK (PaymentStatus IN ('Paid', 'Unpaid')),
    CONSTRAINT fk_bill_record
        FOREIGN KEY (Record_ID) REFERENCES MEDICAL_RECORD(Record_ID)
);

-- 1.7 PATIENT_PHONE  (multivalued attribute)
CREATE TABLE PATIENT_PHONE (
    Patient_ID    INT         NOT NULL,
    Phone_Number  VARCHAR(15) UNIQUE NOT NULL,
    PRIMARY KEY (Patient_ID, Phone_Number),
    CONSTRAINT fk_patient_phone
        FOREIGN KEY (Patient_ID) REFERENCES PATIENT(Patient_ID)
);

-- 1.8 APPOINTMENT_SYMPTOMS  (multivalued attribute)
CREATE TABLE APPOINTMENT_SYMPTOMS (
    Appointment_ID  INT          NOT NULL,
    Symptom         VARCHAR(100) NOT NULL,
    PRIMARY KEY (Appointment_ID, Symptom),
    CONSTRAINT fk_symptom_appointment
        FOREIGN KEY (Appointment_ID) REFERENCES APPOINTMENT(Appointment_ID)
);


-- ============================================================
-- DERIVED ATTRIBUTES  (as VIEWs — cleaner than bare SELECTs)
-- ============================================================

-- 1.9 Derived Attribute — Age (computed from DOB)
CREATE OR REPLACE VIEW PATIENT_WITH_AGE AS
SELECT
    Patient_ID,
    FirstName,
    LastName,
    DOB,
    TIMESTAMPDIFF(YEAR, DOB, CURDATE()) AS Age
FROM PATIENT;

-- 1.10 Derived Attribute — Day of Week (computed from ApptDate)
CREATE OR REPLACE VIEW APPOINTMENT_DAY AS
SELECT
    CONCAT(P.FirstName, ' ', P.LastName)    AS PatientName,
    TIMESTAMPDIFF(YEAR, P.DOB, CURDATE())   AS Age,
    A.ApptDate,
    DAYNAME(A.ApptDate)                     AS DayOfWeek
FROM PATIENT P
JOIN APPOINTMENT A ON P.Patient_ID = A.Patient_ID;


-- ============================================================
-- PART 2: INSERT DATA
-- ============================================================

-- 1. Departments
INSERT INTO DEPARTMENT VALUES (1, 'Cardiology',   'Block A');
INSERT INTO DEPARTMENT VALUES (2, 'Neurology',    'Block B');
INSERT INTO DEPARTMENT VALUES (3, 'Orthopedics',  'Block C');
INSERT INTO DEPARTMENT VALUES (4, 'Pediatrics',   'Block D');

-- 2. Patients
INSERT INTO PATIENT VALUES (101, 'Naman',  'Ghodake', '2002-05-12', 'M', 'Pune');
INSERT INTO PATIENT VALUES (102, 'Akshit', 'Sharma',  '2001-08-20', 'M', 'Delhi');
INSERT INTO PATIENT VALUES (103, 'Kavya',  'Patel',   '2003-02-10', 'F', 'Ahmedabad');
INSERT INTO PATIENT VALUES (104, 'Rohan',  'Verma',   '1999-11-30', 'M', 'Mumbai');

-- 3. Patient Phone (multivalued)
INSERT INTO PATIENT_PHONE VALUES (101, '9876543210');
INSERT INTO PATIENT_PHONE VALUES (101, '9123456780');
INSERT INTO PATIENT_PHONE VALUES (102, '9988776655');
INSERT INTO PATIENT_PHONE VALUES (103, '8899776655');
INSERT INTO PATIENT_PHONE VALUES (104, '7766554433');

-- 4. Doctors
INSERT INTO DOCTOR VALUES (201, 'Arjun', 'Reddy', 'Cardiologist',  '9001112233', 1);
INSERT INTO DOCTOR VALUES (202, 'Sana',  'Khan',  'Neurologist',   '9001112244', 2);
INSERT INTO DOCTOR VALUES (203, 'Raj',   'Mehta', 'Orthopedic',    '9001112255', 3);
INSERT INTO DOCTOR VALUES (204, 'Priya', 'Nair',  'Pediatrician',  '9001112266', 4);

-- 5. Appointments
INSERT INTO APPOINTMENT VALUES (301, 101, 201, '2026-03-10', '10:00');
INSERT INTO APPOINTMENT VALUES (302, 102, 202, '2026-03-11', '11:30');
INSERT INTO APPOINTMENT VALUES (303, 103, 204, '2026-03-12', '09:45');
INSERT INTO APPOINTMENT VALUES (304, 104, 203, '2026-03-13', '12:15');

-- 6. Appointment Symptoms (multivalued)
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (301, 'Chest Tightness');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (301, 'Shortness of Breath');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (302, 'Severe Headache');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (302, 'Dizziness');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (303, 'High Fever');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (303, 'Cold');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (304, 'Joint Pain');
INSERT INTO APPOINTMENT_SYMPTOMS VALUES (304, 'Swelling');

-- 7. Medical Records
INSERT INTO MEDICAL_RECORD VALUES (401, 301, 'Mild Heart Issue',  'Medication',           'Take tablets twice daily');
INSERT INTO MEDICAL_RECORD VALUES (402, 302, 'Migraine',          'Pain Relief Therapy',  'Avoid stress and bright light');
INSERT INTO MEDICAL_RECORD VALUES (403, 303, 'Viral Fever',       'Rest and Fluids',      'Paracetamol for 3 days');
INSERT INTO MEDICAL_RECORD VALUES (404, 304, 'Ligament Strain',   'Physiotherapy',        'Daily stretching exercises');

-- 8. Bills
INSERT INTO BILL VALUES (501, 401, '2026-03-10', 2500, 'Paid');
INSERT INTO BILL VALUES (502, 402, '2026-03-11', 1800, 'Unpaid');
INSERT INTO BILL VALUES (503, 403, '2026-03-12', 1200, 'Paid');
INSERT INTO BILL VALUES (504, 404, '2026-03-13', 2000, 'Unpaid');


-- ============================================================
-- PART 3: SQL QUERIES  (MySQL syntax)
-- ============================================================

-- Query 3.1 — Doctor-Department Details (INNER JOIN)
SELECT
    D.Doctor_ID,
    CONCAT(D.FirstName, ' ', D.LastName) AS DoctorName,
    D.Specialization,
    Dept.DepartmentName,
    Dept.Location
FROM DOCTOR D
JOIN DEPARTMENT Dept ON D.Department_ID = Dept.DepartmentID;

-- Query 3.2 — Patient Consultation History (Multiple JOINs + ORDER BY)
SELECT
    CONCAT(P.FirstName, ' ', P.LastName) AS PatientName,
    CONCAT(D.FirstName, ' ', D.LastName) AS DoctorName,
    A.ApptDate,
    S.Symptom
FROM PATIENT P
JOIN APPOINTMENT A          ON P.Patient_ID    = A.Patient_ID
JOIN DOCTOR D               ON A.Doctor_ID     = D.Doctor_ID
JOIN APPOINTMENT_SYMPTOMS S ON A.Appointment_ID = S.Appointment_ID
ORDER BY A.ApptDate;

-- Query 3.3 — Revenue by Department (Aggregation + GROUP BY)
SELECT
    Dept.DepartmentName,
    SUM(B.TotalAmount) AS TotalRevenue
FROM BILL B
JOIN MEDICAL_RECORD MR  ON B.Record_ID       = MR.Record_ID
JOIN APPOINTMENT A       ON MR.Appointment_ID = A.Appointment_ID
JOIN DOCTOR D            ON A.Doctor_ID       = D.Doctor_ID
JOIN DEPARTMENT Dept     ON D.Department_ID   = Dept.DepartmentID
GROUP BY Dept.DepartmentName;

-- Query 3.4 — Patients with Pending Payments (Filter + Multivalued JOIN)
SELECT
    P.FirstName,
    P.LastName,
    PH.Phone_Number,
    B.TotalAmount,
    B.PaymentStatus
FROM BILL B
JOIN MEDICAL_RECORD MR  ON B.Record_ID       = MR.Record_ID
JOIN APPOINTMENT A       ON MR.Appointment_ID = A.Appointment_ID
JOIN PATIENT P           ON A.Patient_ID      = P.Patient_ID
JOIN PATIENT_PHONE PH    ON P.Patient_ID      = PH.Patient_ID
WHERE B.PaymentStatus = 'Unpaid';

-- Query 3.5 — High-Frequency Patients (GROUP BY + HAVING)
SELECT
    P.FirstName,
    P.LastName,
    COUNT(A.Appointment_ID) AS TotalAppointments
FROM PATIENT P
JOIN APPOINTMENT A ON P.Patient_ID = A.Patient_ID
GROUP BY P.FirstName, P.LastName
HAVING COUNT(A.Appointment_ID) > 1;
