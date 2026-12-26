# Hospital Management System

A clean, modern, and responsive **Hospital Management System (MediCare HMS)** built using **Google Antigravity** with **pure HTML, CSS, and vanilla JavaScript**. It runs directly in the browser with **zero backend, zero frameworks, and zero external dependencies** — all fictional sample data is stored locally in `localStorage`.

---

## Key Features

- **Role-Based Authentication & Menus** — Login screen with one-click demo accounts for **Admin**, **Doctor**, **Receptionist**, and **Patient**, plus automatic route guards and role-specific sidebar menus.
- **Dashboard Analytics** — Real-time KPI stat cards (patients, doctors, today's appointments, available beds, unpaid bills), an HTML5 `<canvas>` 7-day appointment chart, CSS progress bars for operations summary, and quick tables for today's schedule and unpaid bills.
- **Patient Management** — Register, edit, delete (with custom confirmation modal), search/filter by gender, and view full medical history (appointments, prescriptions, and billing summary).
- **Doctor Directory** — Card grid displaying department, specialization, consultation fee, working days/hours, department filter, and Admin CRUD controls.
- **Smart Appointment Scheduling** — Book, reschedule, complete, and cancel appointments with live doctor schedule hints and business-rule validation:
  - Prevents double-booking the same doctor at the same date and time.
  - Enforces doctor working days and hours and blocks past dates/times.
- **Prescriptions** — Doctors can write prescriptions with dynamic medicine rows and advice notes, with a print-friendly Rx preview.
- **Wards & Beds** — Visual bed grid across General, ICU, Private, and Pediatric wards supporting admit/discharge workflows:
  - Prevents assigning an already occupied bed.
  - Blocks discharging a patient who has unpaid (`Due`) bills.
- **Billing & Invoices** — Tracks consultation, bed (`days × daily rate`), and medicine charges with live auto-calculated totals, `Paid` / `Due` status management, and printable invoices.
- **Patient Portal** — Dedicated view scoped strictly to the logged-in patient's own appointments, prescriptions, and bills.
- **Modern UI & UX** — Teal/blue medical theme using CSS custom properties, persisted dark mode toggle, modal forms, toast notifications, responsive mobile sidebar drawer, and `@media print` styling.

---

## Tech Stack

- **HTML5** — Semantic multi-page layout with plain `<script>` tags (no ES modules)
- **CSS3** — CSS variables, Grid/Flexbox, dark mode (`[data-theme="dark"]`), animations, and `@media print`
- **Vanilla JavaScript** — Global `HMS` storage layer (`localStorage`), DOM rendering, HTML5 `<canvas>` chart, and validation rules
- **Inline SVG Icons** — Lightweight offline-ready icons with zero external packages

---

## Screenshots

### 1. Login Page
![Login Page](screenshots/1.png)

### 2. Dashboard
![Dashboard](screenshots/2.png)

### 3. Patients Management
![Patients Management](screenshots/3.png)

### 4. Doctors Directory
![Doctors Directory](screenshots/4.png)

### 5. Appointments
![Appointments](screenshots/5.png)

### 6. Prescriptions
![Prescriptions](screenshots/6.png)

### 7. Billing & Invoices
![Billing and Invoices](screenshots/7.png)

---

## Demo Accounts

All fictional demo accounts share the password: **`password123`**

| Role | Email | Access |
| :--- | :--- | :--- |
| **Admin** | `admin@medicare.local` | Full access to all modules, CRUD operations, and billing |
| **Doctor** | `dr.patel@medicare.local` | View patients/history, manage own appointments, write prescriptions, admit/discharge |
| **Receptionist** | `reception@medicare.local` | Register/edit patients, schedule appointments, admit/discharge, create & settle bills |
| **Patient** | `patient@medicare.local` | Scoped to `patient-portal.html` (own appointments, prescriptions, and bills only) |

Use the **Reset Demo Data** button at the bottom of the sidebar at any time to restore the initial fictional dataset.

---

## Project Structure

```text
├── index.html              # Login page
├── dashboard.html          # Overview metrics & canvas chart
├── patients.html           # Patient CRUD, search & medical history
├── doctors.html            # Doctor directory, departments & schedules
├── appointments.html       # Booking & conflict/schedule validation
├── prescriptions.html      # Prescriptions & printable Rx
├── wards.html              # Visual ward/bed grid & admissions
├── billing.html            # Auto-calculated billing & printable invoices
├── patient-portal.html     # Patient-only portal
├── css/
│   └── style.css           # Design system, dark mode & print styles
├── js/
│   ├── storage.js          # localStorage layer, seed data, auth & UI helpers
│   ├── login.js
│   ├── dashboard.js
│   ├── patients.js
│   ├── doctors.js
│   ├── appointments.js
│   ├── prescriptions.js
│   ├── wards.js
│   ├── billing.js
│   └── patient-portal.js
├── screenshots/            # Application screenshots (1.png – 7.png)
└── README.md
```

---

## How to Run Locally

1. Clone this repository:
   ```bash
   git clone https://github.com/nurulislamkhanrafael/Hospital-Management-System.git
   ```
2. Open the project folder and double-click `index.html` in any modern web browser (Chrome, Edge, Firefox, or Safari).
   - No installation, server, or build step is required.
3. Click any **Quick Demo Account** button on the login screen (or enter the credentials above) to explore.
