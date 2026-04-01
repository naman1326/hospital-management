const express = require("express");
const router  = express.Router();
const db      = require("../db");

// ── GET /api/patients ─────────────────────────────────────
// Returns all patients with computed age and their phone numbers
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.Patient_ID,
        p.FirstName,
        p.LastName,
        p.DOB,
        TIMESTAMPDIFF(YEAR, p.DOB, CURDATE()) AS Age,
        p.Gender,
        p.Address,
        GROUP_CONCAT(pp.Phone_Number) AS PhoneNumbers
      FROM PATIENT p
      LEFT JOIN PATIENT_PHONE pp ON p.Patient_ID = pp.Patient_ID
      GROUP BY p.Patient_ID
      ORDER BY p.Patient_ID
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/patients/search?q=name ──────────────────────
router.get("/search", async (req, res) => {
  const { q } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT
        p.Patient_ID,
        p.FirstName,
        p.LastName,
        p.DOB,
        TIMESTAMPDIFF(YEAR, p.DOB, CURDATE()) AS Age,
        p.Gender,
        p.Address,
        GROUP_CONCAT(pp.Phone_Number) AS PhoneNumbers
      FROM PATIENT p
      LEFT JOIN PATIENT_PHONE pp ON p.Patient_ID = pp.Patient_ID
      WHERE p.FirstName LIKE ? OR p.LastName LIKE ? OR p.Patient_ID = ?
      GROUP BY p.Patient_ID
    `, [`%${q}%`, `%${q}%`, Number(q) || 0]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/patients/:id ─────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        p.*,
        TIMESTAMPDIFF(YEAR, p.DOB, CURDATE()) AS Age,
        GROUP_CONCAT(pp.Phone_Number) AS PhoneNumbers
      FROM PATIENT p
      LEFT JOIN PATIENT_PHONE pp ON p.Patient_ID = pp.Patient_ID
      WHERE p.Patient_ID = ?
      GROUP BY p.Patient_ID
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Patient not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/patients ────────────────────────────────────
// Body: { Patient_ID, FirstName, LastName, DOB, Gender, Address, PhoneNumbers: [] }
router.post("/", async (req, res) => {
  const { Patient_ID, FirstName, LastName, DOB, Gender, Address, PhoneNumbers } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO PATIENT (Patient_ID, FirstName, LastName, DOB, Gender, Address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Patient_ID, FirstName, LastName, DOB, Gender, Address]
    );

    if (PhoneNumbers && PhoneNumbers.length > 0) {
      for (const phone of PhoneNumbers) {
        await conn.query(
          `INSERT INTO PATIENT_PHONE (Patient_ID, Phone_Number) VALUES (?, ?)`,
          [Patient_ID, phone]
        );
      }
    }

    await conn.commit();
    res.status(201).json({ message: "Patient added successfully", Patient_ID });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ── PUT /api/patients/:id ─────────────────────────────────
router.put("/:id", async (req, res) => {
  const { FirstName, LastName, DOB, Gender, Address, PhoneNumbers } = req.body;
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      `UPDATE PATIENT SET FirstName=?, LastName=?, DOB=?, Gender=?, Address=?
       WHERE Patient_ID=?`,
      [FirstName, LastName, DOB, Gender, Address, req.params.id]
    );

    if (PhoneNumbers && PhoneNumbers.length > 0) {
      await conn.query(`DELETE FROM PATIENT_PHONE WHERE Patient_ID = ?`, [req.params.id]);
      for (const phone of PhoneNumbers) {
        await conn.query(
          `INSERT INTO PATIENT_PHONE (Patient_ID, Phone_Number) VALUES (?, ?)`,
          [req.params.id, phone]
        );
      }
    }

    await conn.commit();
    res.json({ message: "Patient updated successfully" });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ── DELETE /api/patients/:id ──────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await db.query(`DELETE FROM PATIENT WHERE Patient_ID = ?`, [req.params.id]);
    res.json({ message: "Patient deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
