const express = require("express");
const db = require("../db");

const router = express.Router();
const doctorId = (req) => req.user.doctorId;

router.get("/patients", async (req, res) => {
  const did = doctorId(req);
  try {
    const [rows] = await db.query(
      `
      SELECT
        p.Patient_ID,
        p.FirstName,
        p.LastName,
        p.DOB,
        TIMESTAMPDIFF(YEAR, p.DOB, CURDATE()) AS Age,
        p.Gender,
        p.Address,
        (SELECT GROUP_CONCAT(pp.Phone_Number) FROM PATIENT_PHONE pp WHERE pp.Patient_ID = p.Patient_ID) AS PhoneNumbers
      FROM PATIENT p
      WHERE p.Patient_ID IN (SELECT DISTINCT a.Patient_ID FROM APPOINTMENT a WHERE a.Doctor_ID = ?)
      ORDER BY p.LastName, p.FirstName
    `,
      [did]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/appointments", async (req, res) => {
  const did = doctorId(req);
  try {
    const [rows] = await db.query(
      `
      SELECT
        a.Appointment_ID,
        a.ApptDate,
        a.ApptTime,
        DAYNAME(a.ApptDate) AS DayOfWeek,
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        p.Patient_ID,
        dept.DepartmentName,
        GROUP_CONCAT(s.Symptom ORDER BY s.Symptom) AS Symptoms
      FROM APPOINTMENT a
      JOIN PATIENT p ON a.Patient_ID = p.Patient_ID
      JOIN DOCTOR d ON a.Doctor_ID = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      LEFT JOIN APPOINTMENT_SYMPTOMS s ON a.Appointment_ID = s.Appointment_ID
      WHERE a.Doctor_ID = ?
      GROUP BY a.Appointment_ID
      ORDER BY a.ApptDate DESC, a.ApptTime DESC
    `,
      [did]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/records", async (req, res) => {
  const did = doctorId(req);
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
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        p.Patient_ID
      FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p ON a.Patient_ID = p.Patient_ID
      WHERE a.Doctor_ID = ?
      ORDER BY mr.Record_ID DESC
    `,
      [did]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/appointments/:id", async (req, res) => {
  const did = doctorId(req);
  const { Patient_ID, ApptDate, ApptTime, Symptoms } = req.body;
  const conn = await db.getConnection();
  try {
    const [[appt]] = await conn.query(
      `SELECT Appointment_ID FROM APPOINTMENT WHERE Appointment_ID = ? AND Doctor_ID = ?`,
      [req.params.id, did]
    );
    if (!appt) return res.status(404).json({ error: "Appointment not found or access denied" });

    await conn.beginTransaction();
    await conn.query(
      `UPDATE APPOINTMENT SET Patient_ID=?, ApptDate=?, ApptTime=? WHERE Appointment_ID=? AND Doctor_ID=?`,
      [Patient_ID, ApptDate, ApptTime, req.params.id, did]
    );
    if (Symptoms != null) {
      await conn.query(`DELETE FROM APPOINTMENT_SYMPTOMS WHERE Appointment_ID = ?`, [req.params.id]);
      for (const symptom of Symptoms) {
        await conn.query(
          `INSERT INTO APPOINTMENT_SYMPTOMS (Appointment_ID, Symptom) VALUES (?, ?)`,
          [req.params.id, symptom]
        );
      }
    }
    await conn.commit();
    res.json({ message: "Appointment updated" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

router.post("/appointments", async (req, res) => {
  const did = doctorId(req);
  const { Appointment_ID, Patient_ID, ApptDate, ApptTime, Symptoms } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `INSERT INTO APPOINTMENT (Appointment_ID, Patient_ID, Doctor_ID, ApptDate, ApptTime)
       VALUES (?, ?, ?, ?, ?)`,
      [Appointment_ID, Patient_ID, did, ApptDate, ApptTime]
    );
    if (Symptoms && Symptoms.length > 0) {
      for (const symptom of Symptoms) {
        await conn.query(
          `INSERT INTO APPOINTMENT_SYMPTOMS (Appointment_ID, Symptom) VALUES (?, ?)`,
          [Appointment_ID, symptom]
        );
      }
    }
    await conn.commit();
    res.status(201).json({ message: "Appointment created", Appointment_ID });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

router.put("/records/:id", async (req, res) => {
  const did = doctorId(req);
  const { Diagnosis, Treatment, Prescription } = req.body;
  try {
    const [r] = await db.query(
      `
      SELECT mr.Record_ID FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      WHERE mr.Record_ID = ? AND a.Doctor_ID = ?
    `,
      [req.params.id, did]
    );
    if (r.length === 0) return res.status(404).json({ error: "Record not found or access denied" });
    await db.query(
      `UPDATE MEDICAL_RECORD SET Diagnosis=?, Treatment=?, Prescription=? WHERE Record_ID=?`,
      [Diagnosis, Treatment, Prescription, req.params.id]
    );
    res.json({ message: "Record updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/records", async (req, res) => {
  const did = doctorId(req);
  const { Record_ID, Appointment_ID, Diagnosis, Treatment, Prescription } = req.body;
  try {
    const [rows] = await db.query(
      `SELECT Appointment_ID FROM APPOINTMENT WHERE Appointment_ID = ? AND Doctor_ID = ?`,
      [Appointment_ID, did]
    );
    if (rows.length === 0) {
      return res.status(403).json({ error: "Appointment not found or not yours" });
    }
    await db.query(
      `INSERT INTO MEDICAL_RECORD (Record_ID, Appointment_ID, Diagnosis, Treatment, Prescription)
       VALUES (?, ?, ?, ?, ?)`,
      [Record_ID, Appointment_ID, Diagnosis, Treatment, Prescription]
    );
    res.status(201).json({ message: "Medical record created", Record_ID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
