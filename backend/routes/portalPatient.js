const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/appointments", async (req, res) => {
  const pid = req.user.patientId;
  try {
    const [rows] = await db.query(
      `
      SELECT
        a.Appointment_ID,
        a.ApptDate,
        a.ApptTime,
        DAYNAME(a.ApptDate)                        AS DayOfWeek,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName,
        d.Doctor_ID,
        dept.DepartmentName,
        GROUP_CONCAT(s.Symptom ORDER BY s.Symptom) AS Symptoms
      FROM APPOINTMENT a
      JOIN DOCTOR d ON a.Doctor_ID = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      LEFT JOIN APPOINTMENT_SYMPTOMS s ON a.Appointment_ID = s.Appointment_ID
      WHERE a.Patient_ID = ?
      GROUP BY a.Appointment_ID
      ORDER BY a.ApptDate DESC, a.ApptTime DESC
    `,
      [pid]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/records", async (req, res) => {
  const pid = req.user.patientId;
  try {
    const [rows] = await db.query(
      `
      SELECT
        mr.Record_ID,
        mr.Diagnosis,
        mr.Treatment,
        mr.Prescription,
        a.Appointment_ID,
        a.ApptDate,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName
      FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN DOCTOR d ON a.Doctor_ID = d.Doctor_ID
      WHERE a.Patient_ID = ?
      ORDER BY mr.Record_ID DESC
    `,
      [pid]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/bills", async (req, res) => {
  const pid = req.user.patientId;
  try {
    const [rows] = await db.query(
      `
      SELECT
        b.Bill_ID,
        b.BillDate,
        b.TotalAmount,
        b.PaymentStatus,
        mr.Record_ID,
        mr.Diagnosis,
        dept.DepartmentName,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName
      FROM BILL b
      JOIN MEDICAL_RECORD mr ON b.Record_ID = mr.Record_ID
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p ON a.Patient_ID = p.Patient_ID
      JOIN DOCTOR d ON a.Doctor_ID = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      WHERE p.Patient_ID = ?
      ORDER BY b.BillDate DESC
    `,
      [pid]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
