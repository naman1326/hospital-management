const express = require("express");
const router  = express.Router();
const db      = require("../db");

// ── GET /api/records ──────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        mr.Record_ID,
        mr.Diagnosis,
        mr.Treatment,
        mr.Prescription,
        a.Appointment_ID,
        a.ApptDate,
        CONCAT(p.FirstName,' ',p.LastName)  AS PatientName,
        p.Patient_ID,
        CONCAT(d.FirstName,' ',d.LastName)  AS DoctorName,
        d.Doctor_ID
      FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p     ON a.Patient_ID      = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID       = d.Doctor_ID
      ORDER BY mr.Record_ID DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/records/search?q= ────────────────────────────
router.get("/search", async (req, res) => {
  const { q } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT
        mr.Record_ID,
        mr.Diagnosis,
        mr.Treatment,
        mr.Prescription,
        a.ApptDate,
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName
      FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p     ON a.Patient_ID      = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID       = d.Doctor_ID
      WHERE p.FirstName LIKE ? OR p.LastName LIKE ?
        OR mr.Diagnosis LIKE ? OR mr.Record_ID = ?
    `, [`%${q}%`, `%${q}%`, `%${q}%`, Number(q) || 0]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/records/:id ──────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        mr.*,
        a.ApptDate, a.ApptTime,
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName
      FROM MEDICAL_RECORD mr
      JOIN APPOINTMENT a ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p     ON a.Patient_ID      = p.Patient_ID
      JOIN DOCTOR d      ON a.Doctor_ID       = d.Doctor_ID
      WHERE mr.Record_ID = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Record not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/records ─────────────────────────────────────
router.post("/", async (req, res) => {
  const { Record_ID, Appointment_ID, Diagnosis, Treatment, Prescription } = req.body;
  try {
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

// ── PUT /api/records/:id ──────────────────────────────────
router.put("/:id", async (req, res) => {
  const { Diagnosis, Treatment, Prescription } = req.body;
  try {
    await db.query(
      `UPDATE MEDICAL_RECORD SET Diagnosis=?, Treatment=?, Prescription=?
       WHERE Record_ID=?`,
      [Diagnosis, Treatment, Prescription, req.params.id]
    );
    res.json({ message: "Medical record updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/records/:id ───────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await db.query(`DELETE FROM MEDICAL_RECORD WHERE Record_ID = ?`, [req.params.id]);
    res.json({ message: "Medical record deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
