const express = require("express");
const router  = express.Router();
const db      = require("../db");

// ── GET /api/bills ────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        b.Bill_ID,
        b.BillDate,
        b.TotalAmount,
        b.PaymentStatus,
        mr.Record_ID,
        mr.Diagnosis,
        CONCAT(p.FirstName,' ',p.LastName)  AS PatientName,
        p.Patient_ID,
        CONCAT(d.FirstName,' ',d.LastName)  AS DoctorName,
        dept.DepartmentName
      FROM BILL b
      JOIN MEDICAL_RECORD mr  ON b.Record_ID        = mr.Record_ID
      JOIN APPOINTMENT a      ON mr.Appointment_ID  = a.Appointment_ID
      JOIN PATIENT p          ON a.Patient_ID       = p.Patient_ID
      JOIN DOCTOR d           ON a.Doctor_ID        = d.Doctor_ID
      JOIN DEPARTMENT dept    ON d.Department_ID    = dept.DepartmentID
      ORDER BY b.BillDate DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/bills/stats ──────────────────────────────────
// Dashboard stats: total revenue, paid, unpaid, per department
router.get("/stats/summary", async (req, res) => {
  try {
    const [[totals]] = await db.query(`
      SELECT
        SUM(TotalAmount)                              AS TotalRevenue,
        SUM(CASE WHEN PaymentStatus='Paid'   THEN TotalAmount ELSE 0 END) AS PaidAmount,
        SUM(CASE WHEN PaymentStatus='Unpaid' THEN TotalAmount ELSE 0 END) AS UnpaidAmount,
        COUNT(*)                                      AS TotalBills,
        SUM(CASE WHEN PaymentStatus='Paid'   THEN 1 ELSE 0 END) AS PaidCount,
        SUM(CASE WHEN PaymentStatus='Unpaid' THEN 1 ELSE 0 END) AS UnpaidCount
      FROM BILL
    `);

    const [byDept] = await db.query(`
      SELECT
        dept.DepartmentName,
        SUM(b.TotalAmount) AS Revenue
      FROM BILL b
      JOIN MEDICAL_RECORD mr ON b.Record_ID       = mr.Record_ID
      JOIN APPOINTMENT a     ON mr.Appointment_ID = a.Appointment_ID
      JOIN DOCTOR d          ON a.Doctor_ID       = d.Doctor_ID
      JOIN DEPARTMENT dept   ON d.Department_ID   = dept.DepartmentID
      GROUP BY dept.DepartmentName
      ORDER BY Revenue DESC
    `);

    res.json({ totals, byDept });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/bills/search?q= ──────────────────────────────
router.get("/search", async (req, res) => {
  const { q, status } = req.query;
  try {
    let query = `
      SELECT
        b.Bill_ID, b.BillDate, b.TotalAmount, b.PaymentStatus,
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        dept.DepartmentName
      FROM BILL b
      JOIN MEDICAL_RECORD mr ON b.Record_ID       = mr.Record_ID
      JOIN APPOINTMENT a     ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p         ON a.Patient_ID      = p.Patient_ID
      JOIN DOCTOR d          ON a.Doctor_ID       = d.Doctor_ID
      JOIN DEPARTMENT dept   ON d.Department_ID   = dept.DepartmentID
      WHERE 1=1
    `;
    const params = [];

    if (q) {
      query += ` AND (p.FirstName LIKE ? OR p.LastName LIKE ? OR b.Bill_ID = ?)`;
      params.push(`%${q}%`, `%${q}%`, Number(q) || 0);
    }
    if (status) {
      query += ` AND b.PaymentStatus = ?`;
      params.push(status);
    }
    query += ` ORDER BY b.BillDate DESC`;

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/bills/:id ────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.*, mr.Diagnosis,
        CONCAT(p.FirstName,' ',p.LastName) AS PatientName,
        CONCAT(d.FirstName,' ',d.LastName) AS DoctorName,
        dept.DepartmentName
      FROM BILL b
      JOIN MEDICAL_RECORD mr ON b.Record_ID       = mr.Record_ID
      JOIN APPOINTMENT a     ON mr.Appointment_ID = a.Appointment_ID
      JOIN PATIENT p         ON a.Patient_ID      = p.Patient_ID
      JOIN DOCTOR d          ON a.Doctor_ID       = d.Doctor_ID
      JOIN DEPARTMENT dept   ON d.Department_ID   = dept.DepartmentID
      WHERE b.Bill_ID = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Bill not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/bills ───────────────────────────────────────
router.post("/", async (req, res) => {
  const { Bill_ID, Record_ID, BillDate, TotalAmount, PaymentStatus } = req.body;
  try {
    await db.query(
      `INSERT INTO BILL (Bill_ID, Record_ID, BillDate, TotalAmount, PaymentStatus)
       VALUES (?, ?, ?, ?, ?)`,
      [Bill_ID, Record_ID, BillDate, TotalAmount, PaymentStatus]
    );
    res.status(201).json({ message: "Bill created", Bill_ID });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/bills/:id/status ───────────────────────────
// Quick toggle: mark as Paid / Unpaid
router.patch("/:id/status", async (req, res) => {
  const { PaymentStatus } = req.body;
  try {
    await db.query(
      `UPDATE BILL SET PaymentStatus = ? WHERE Bill_ID = ?`,
      [PaymentStatus, req.params.id]
    );
    res.json({ message: "Payment status updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/bills/:id ────────────────────────────────────
router.put("/:id", async (req, res) => {
  const { BillDate, TotalAmount, PaymentStatus } = req.body;
  try {
    await db.query(
      `UPDATE BILL SET BillDate=?, TotalAmount=?, PaymentStatus=? WHERE Bill_ID=?`,
      [BillDate, TotalAmount, PaymentStatus, req.params.id]
    );
    res.json({ message: "Bill updated" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/bills/:id ─────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await db.query(`DELETE FROM BILL WHERE Bill_ID = ?`, [req.params.id]);
    res.json({ message: "Bill deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
