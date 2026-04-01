const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "hms-dev-secret-change-me";

function signPayload(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

function authenticate(req, res, next) {
  const hdr = req.headers.authorization;
  if (!hdr || !hdr.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization required" });
  }
  try {
    req.user = jwt.verify(hdr.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session" });
  }
}

function requireManagement(req, res, next) {
  if (req.user.role !== "management") {
    return res.status(403).json({ error: "Management access only" });
  }
  next();
}

function requirePatient(req, res, next) {
  if (req.user.role !== "patient" || req.user.patientId == null) {
    return res.status(403).json({ error: "Patient access only" });
  }
  next();
}

function requireDoctor(req, res, next) {
  if (req.user.role !== "doctor" || req.user.doctorId == null) {
    return res.status(403).json({ error: "Doctor access only" });
  }
  next();
}

module.exports = {
  JWT_SECRET,
  signPayload,
  authenticate,
  requireManagement,
  requirePatient,
  requireDoctor,
};
