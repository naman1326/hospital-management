const express = require("express");
const db = require("../db");
const { signPayload } = require("../middleware/auth");

const router = express.Router();

/** POST { role: patient|doctor|management, username, password } */
router.post("/login", async (req, res) => {
  const { role, username, password } = req.body || {};
  const u = (username || "").trim();
  const p = (password || "").trim();

  try {
    if (role === "management") {
      if (u.toLowerCase() !== "system" || p !== "system") {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = signPayload({ role: "management", name: "System" });
      return res.json({
        token,
        user: { role: "management", name: "System", patientId: null, doctorId: null },
      });
    }

    if (role === "patient") {
      if (!u || !p) return res.status(400).json({ error: "Username and password required" });
      const pid = Number(p);
      if (!Number.isFinite(pid)) {
        return res.status(401).json({ error: "Password must be your patient ID" });
      }
      const [rows] = await db.query(
        `SELECT Patient_ID, FirstName, LastName FROM PATIENT
         WHERE LOWER(TRIM(FirstName)) = LOWER(?) AND Patient_ID = ?`,
        [u, pid]
      );
      if (rows.length === 0) {
        return res.status(401).json({ error: "Invalid first name or patient ID" });
      }
      const row = rows[0];
      const token = signPayload({
        role: "patient",
        patientId: row.Patient_ID,
        name: `${row.FirstName} ${row.LastName}`,
      });
      return res.json({
        token,
        user: {
          role: "patient",
          name: `${row.FirstName} ${row.LastName}`,
          patientId: row.Patient_ID,
          doctorId: null,
        },
      });
    }

    if (role === "doctor") {
      if (!u || !p) return res.status(400).json({ error: "Username and password required" });
      const did = Number(p);
      if (!Number.isFinite(did)) {
        return res.status(401).json({ error: "Password must be your doctor ID" });
      }
      const [rows] = await db.query(
        `SELECT Doctor_ID, FirstName, LastName FROM DOCTOR
         WHERE LOWER(TRIM(FirstName)) = LOWER(?) AND Doctor_ID = ?`,
        [u, did]
      );
      if (rows.length === 0) {
        return res.status(401).json({ error: "Invalid first name or doctor ID" });
      }
      const row = rows[0];
      const token = signPayload({
        role: "doctor",
        doctorId: row.Doctor_ID,
        name: `Dr. ${row.FirstName} ${row.LastName}`,
      });
      return res.json({
        token,
        user: {
          role: "doctor",
          name: `Dr. ${row.FirstName} ${row.LastName}`,
          patientId: null,
          doctorId: row.Doctor_ID,
        },
      });
    }

    return res.status(400).json({ error: "Invalid role" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
