const express = require("express");
const router  = express.Router();
const db      = require("../db");

// ── GET /api/doctors ──────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        d.Doctor_ID,
        d.FirstName,
        d.LastName,
        d.Specialization,
        d.Phone,
        dept.DepartmentID,
        dept.DepartmentName,
        dept.Location
      FROM DOCTOR d
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      ORDER BY d.Doctor_ID
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/doctors/search?q= ────────────────────────────
router.get("/search", async (req, res) => {
  const { q } = req.query;
  try {
    const [rows] = await db.query(`
      SELECT d.*, dept.DepartmentName
      FROM DOCTOR d
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      WHERE d.FirstName LIKE ? OR d.LastName LIKE ?
        OR d.Specialization LIKE ? OR d.Doctor_ID = ?
    `, [`%${q}%`, `%${q}%`, `%${q}%`, Number(q) || 0]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/doctors/departments ─────────────────────────
// Used to populate dropdowns in the frontend
router.get("/departments/all", async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM DEPARTMENT ORDER BY DepartmentID`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/doctors/:id ──────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT d.*, dept.DepartmentName, dept.Location
      FROM DOCTOR d
      JOIN DEPARTMENT dept ON d.Department_ID = dept.DepartmentID
      WHERE d.Doctor_ID = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Doctor not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/doctors ─────────────────────────────────────
router.post("/", async (req, res) => {
  const { Doctor_ID, FirstName, LastName, Specialization, Phone, Department_ID } = req.body;
  try {
    await db.query(
      `INSERT INTO DOCTOR (Doctor_ID, FirstName, LastName, Specialization, Phone, Department_ID)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Doctor_ID, FirstName, LastName, Specialization, Phone, Department_ID]
    );
    res.status(201).json({ message: "Doctor added successfully", Doctor_ID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/doctors/:id ──────────────────────────────────
router.put("/:id", async (req, res) => {
  const { FirstName, LastName, Specialization, Phone, Department_ID } = req.body;
  try {
    await db.query(
      `UPDATE DOCTOR SET FirstName=?, LastName=?, Specialization=?, Phone=?, Department_ID=?
       WHERE Doctor_ID=?`,
      [FirstName, LastName, Specialization, Phone, Department_ID, req.params.id]
    );
    res.json({ message: "Doctor updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/doctors/:id ───────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await db.query(`DELETE FROM DOCTOR WHERE Doctor_ID = ?`, [req.params.id]);
    res.json({ message: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
