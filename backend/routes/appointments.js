const express = require("express");
const router  = express.Router();
const db      = require("../db");

// ── GET /api/appointments ─────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.Appointment_ID,
        a.ApptDate,
        a.ApptTime,
        DAYNAME(a.ApptDate)                        AS DayOfWeek,
        CONCAT(p.FirstName,' ',p.LastName)         AS PatientName,
        p.Patient_ID,
        CONCAT(d.FirstName,' ',d.LastName)         AS DoctorName,
        d.Doctor_ID,
        dept.DepartmentName,
        GROUP_CONCAT(s.Symptom ORDER BY s.Symptom) AS Symptoms
      FROM APPOINTMENT a
      JOIN PATIENT p     ON a.Patient_ID = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID  = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      LEFT JOIN APPOINTMENT_SYMPTOMS s ON a.Appointment_ID = s.Appointment_ID
      GROUP BY a.Appointment_ID
      ORDER BY a.ApptDate DESC, a.ApptTime DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/appointments/search?q= ──────────────────────
router.get("/search", async (req, res) => {
  const { q } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT
        a.Appointment_ID,
        a.ApptDate,
        a.ApptTime,
        DAYNAME(a.ApptDate)                        AS DayOfWeek,
        CONCAT(p.FirstName,' ',p.LastName)         AS PatientName,
        p.Patient_ID,
        CONCAT(d.FirstName,' ',d.LastName)         AS DoctorName,
        d.Doctor_ID,
        dept.DepartmentName,
        GROUP_CONCAT(s.Symptom ORDER BY s.Symptom) AS Symptoms
      FROM APPOINTMENT a
      JOIN PATIENT p     ON a.Patient_ID = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID  = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      LEFT JOIN APPOINTMENT_SYMPTOMS s ON a.Appointment_ID = s.Appointment_ID
      WHERE p.FirstName LIKE ? OR p.LastName LIKE ?
        OR d.FirstName LIKE ? OR d.LastName LIKE ?
        OR a.Appointment_ID = ?
      GROUP BY a.Appointment_ID
      ORDER BY a.ApptDate DESC
    `, [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, Number(q) || 0]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/appointments/:id ─────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        a.*,
        DAYNAME(a.ApptDate)                        AS DayOfWeek,
        CONCAT(p.FirstName,' ',p.LastName)         AS PatientName,
        CONCAT(d.FirstName,' ',d.LastName)         AS DoctorName,
        dept.DepartmentName,
        GROUP_CONCAT(s.Symptom ORDER BY s.Symptom) AS Symptoms
      FROM APPOINTMENT a
      JOIN PATIENT p     ON a.Patient_ID = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID  = d.Doctor_ID
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      LEFT JOIN APPOINTMENT_SYMPTOMS s ON a.Appointment_ID = s.Appointment_ID
      WHERE a.Appointment_ID = ?
      GROUP BY a.Appointment_ID
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Appointment not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/appointments ────────────────────────────────
// Body: { Appointment_ID, Patient_ID, Doctor_ID, ApptDate, ApptTime, Symptoms: [] }
router.post("/", async (req, res) => {
  const { Appointment_ID, Patient_ID, Doctor_ID, ApptDate, ApptTime, Symptoms } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO APPOINTMENT (Appointment_ID, Patient_ID, Doctor_ID, ApptDate, ApptTime)
       VALUES (?, ?, ?, ?, ?)`,
      [Appointment_ID, Patient_ID, Doctor_ID, ApptDate, ApptTime]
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
    res.status(201).json({ message: "Appointment booked successfully", Appointment_ID });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ── PUT /api/appointments/:id ─────────────────────────────
router.put("/:id", async (req, res) => {
  const { Patient_ID, Doctor_ID, ApptDate, ApptTime, Symptoms } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE APPOINTMENT SET Patient_ID=?, Doctor_ID=?, ApptDate=?, ApptTime=?
       WHERE Appointment_ID=?`,
      [Patient_ID, Doctor_ID, ApptDate, ApptTime, req.params.id]
    );

    if (Symptoms) {
      await conn.query(
        `DELETE FROM APPOINTMENT_SYMPTOMS WHERE Appointment_ID = ?`, [req.params.id]
      );
      for (const symptom of Symptoms) {
        await conn.query(
          `INSERT INTO APPOINTMENT_SYMPTOMS (Appointment_ID, Symptom) VALUES (?, ?)`,
          [req.params.id, symptom]
        );
      }
    }

    await conn.commit();
    res.json({ message: "Appointment updated successfully" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ── DELETE /api/appointments/:id ──────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await db.query(`DELETE FROM APPOINTMENT WHERE Appointment_ID = ?`, [req.params.id]);
    res.json({ message: "Appointment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
