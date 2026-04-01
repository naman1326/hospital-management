const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { authenticate, requireManagement, requirePatient, requireDoctor } = require("./middleware/auth");

const app = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// ── Public ──────────────────────────────────────────────────
app.use("/api/auth", require("./routes/auth"));

// ── Portals (JWT: patient / doctor) ─────────────────────────
app.use("/api/portal/patient", authenticate, requirePatient, require("./routes/portalPatient"));
app.use("/api/portal/doctor", authenticate, requireDoctor, require("./routes/portalDoctor"));

// ── Hospital management (JWT: management only) ────────────
app.use("/api/patients", authenticate, requireManagement, require("./routes/patients"));
app.use("/api/doctors", authenticate, requireManagement, require("./routes/doctors"));
app.use("/api/appointments", authenticate, requireManagement, require("./routes/appointments"));
app.use("/api/records", authenticate, requireManagement, require("./routes/records"));
app.use("/api/bills", authenticate, requireManagement, require("./routes/bills"));

// ── Health check ────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Hospital Management API is running" });
});

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
