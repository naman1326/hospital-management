# Hospital Management System (HMS)

A full-stack, role-based Hospital Management System designed to streamline hospital operations for administrators, doctors, and patients.

## 🚀 Overview

This application provides a comprehensive platform for managing hospital workflows, including patient records, doctor schedules, appointment booking, medical history, and billing. It features three distinct portals with tailored interfaces for different user roles.

## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, React Router, Context API, Vanilla CSS.
- **Backend:** Node.js, Express.js.
- **Database:** MySQL (mysql2).
- **Authentication:** Role-based JWT (JSON Web Tokens).

## ✨ Key Features

### 🏢 Management Portal
- **Dashboard:** At-a-glance view of hospital statistics.
- **Staff & Patient Management:** Create and manage doctor and patient profiles.
- **Appointment Oversight:** View and manage all hospital appointments.
- **Medical Records:** Centralized access to patient health records.
- **Billing System:** Generate and track invoices for medical services.

### 🩺 Doctor Portal
- **Patient Management:** Access medical records of assigned patients.
- **Schedule:** Manage daily appointments and consultations.
- **Medical Updates:** Record diagnoses and update patient health history.

### 👤 Patient Portal
- **Personal Dashboard:** View upcoming appointments and recent medical visits.
- **Appointments:** Self-service appointment booking and tracking.
- **Medical History:** Access personal health records and lab results.
- **Financials:** View and track medical bills and payment history.

## 📦 Project Structure

```text
├── backend/
│   ├── routes/          # API Route definitions
│   ├── middleware/      # Auth & RBAC logic
│   ├── db.js            # MySQL connection pool
│   └── server.js        # Entry point
└── frontend/
    ├── src/
    │   ├── components/  # Reusable UI components
    │   ├── layouts/     # Role-specific layouts
    │   ├── pages/       # Portal views
    │   └── context/     # Auth state management
    └── index.html
```

## ⚙️ Getting Started

### Prerequisites
- Node.js (v16+)
- MySQL Server

### 1. Database Setup
1. Create a new MySQL database (e.g., `hospital_management`).
2. Import the provided SQL schema:
   ```bash
   mysql -u your_username -p hospital_management < hospital_management_mysql.sql
   ```

### 2. Backend Configuration
Navigate to the `backend` directory and install dependencies:
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=hospital_management
JWT_SECRET=your_jwt_secret_key
```
Start the backend:
```bash
npm run dev
```

### 3. Frontend Configuration
Navigate to the `frontend` directory and install dependencies:
```bash
cd frontend
npm install
```
Start the frontend:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 🔐 Access Credentials (Demo)

| Role | Username | Password |
| :--- | :--- | :--- |
| **Management** | `system` | `system` |
| **Doctor** | `[First Name]` | `[Doctor ID]` |
| **Patient** | `[First Name]` | `[Patient ID]` |

*Note: For Doctors and Patients, use the values found in the respective database tables.*

## 📄 License
This project is licensed under the ISC License.
