/* ==========================================================================
   MediCare HMS — localStorage Data Layer, Auth, Role Guards & Shared UI
   Plain global script (no ES modules) — runs directly via index.html
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    initialized: "hms_initialized",
    users: "hms_users",
    session: "hms_session",
    theme: "hms_theme",
    patients: "hms_patients",
    doctors: "hms_doctors",
    appointments: "hms_appointments",
    prescriptions: "hms_prescriptions",
    wards: "hms_wards",
    bills: "hms_bills",
  };

  const ICONS = {
    logo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    patients: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    doctors: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>',
    appointments: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    prescriptions: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',
    wards: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>',
    billing: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    portal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    logout: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    refresh: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    edit: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    eye: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    print: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  };

  const NAV_ITEMS = [
    { key: "dashboard", label: "Dashboard", href: "dashboard.html", icon: ICONS.dashboard, roles: ["admin", "doctor", "receptionist"] },
    { key: "patients", label: "Patients", href: "patients.html", icon: ICONS.patients, roles: ["admin", "doctor", "receptionist"] },
    { key: "doctors", label: "Doctors", href: "doctors.html", icon: ICONS.doctors, roles: ["admin", "doctor", "receptionist"] },
    { key: "appointments", label: "Appointments", href: "appointments.html", icon: ICONS.appointments, roles: ["admin", "doctor", "receptionist"] },
    { key: "prescriptions", label: "Prescriptions", href: "prescriptions.html", icon: ICONS.prescriptions, roles: ["admin", "doctor", "receptionist"] },
    { key: "wards", label: "Wards & Beds", href: "wards.html", icon: ICONS.wards, roles: ["admin", "doctor", "receptionist"] },
    { key: "billing", label: "Billing", href: "billing.html", icon: ICONS.billing, roles: ["admin", "doctor", "receptionist"] },
    { key: "patient-portal", label: "My Health Portal", href: "patient-portal.html", icon: ICONS.portal, roles: ["patient"] },
  ];

  // --------------------------------------------------------------------------
  // Date & Formatting Helpers
  // --------------------------------------------------------------------------
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function toISODate(dateObj) {
    return (
      dateObj.getFullYear() +
      "-" +
      pad(dateObj.getMonth() + 1) +
      "-" +
      pad(dateObj.getDate())
    );
  }

  function todayISO() {
    return toISODate(new Date());
  }

  function offsetDateISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return toISODate(d);
  }

  function getWeekdayShort(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
  }

  function formatDate(isoDate) {
    if (!isoDate) return "—";
    const parts = isoDate.split("-").map(Number);
    if (parts.length !== 3) return isoDate;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatTime(hhmm) {
    if (!hhmm) return "—";
    const parts = hhmm.split(":").map(Number);
    if (parts.length < 2) return hhmm;
    const h = parts[0];
    const m = pad(parts[1]);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${m} ${period}`;
  }

  function formatCurrency(val) {
    const num = Number(val) || 0;
    return "$" + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function isFutureDateTime(dateStr, timeStr) {
    if (!dateStr || !timeStr) return false;
    const dp = dateStr.split("-").map(Number);
    const tp = timeStr.split(":").map(Number);
    const target = new Date(dp[0], dp[1] - 1, dp[2], tp[0], tp[1], 0, 0);
    return target.getTime() > Date.now();
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    if (!name) return "U";
    return name
      .replace(/^Dr\.\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
  }

  function generateId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function nextScheduledDate(daysList, offsetStart) {
    const start = offsetStart || 1;
    for (let i = start; i <= start + 14; i++) {
      const iso = offsetDateISO(i);
      if (daysList.includes(getWeekdayShort(iso))) return iso;
    }
    return offsetDateISO(start);
  }

  // --------------------------------------------------------------------------
  // Storage Core & Seed Data
  // --------------------------------------------------------------------------
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function buildSeedData() {
    const today = todayISO();
    const doc1Next = nextScheduledDate(["Mon", "Tue", "Wed", "Thu", "Fri"], 1);
    const doc2Next = nextScheduledDate(["Mon", "Wed", "Fri", "Sat"], 2);
    const doc3Next = nextScheduledDate(["Tue", "Wed", "Thu", "Fri", "Sat"], 1);

    const users = [
      { id: "usr-admin", name: "Olivia Bennett", email: "admin@medicare.local", password: "password123", role: "admin" },
      { id: "usr-doc1", name: "Dr. Aarav Patel", email: "dr.patel@medicare.local", password: "password123", role: "doctor", doctorId: "doc-1" },
      { id: "usr-recep", name: "Maya Lin", email: "reception@medicare.local", password: "password123", role: "receptionist" },
      { id: "usr-pat1", name: "Liam Anderson", email: "patient@medicare.local", password: "password123", role: "patient", patientId: "pat-1" },
    ];

    const doctors = [
      {
        id: "doc-1",
        name: "Dr. Aarav Patel",
        department: "Cardiology",
        specialization: "Interventional Cardiologist",
        phone: "555-0201",
        email: "dr.patel@medicare.local",
        fee: 150,
        scheduleDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        startTime: "09:00",
        endTime: "17:00",
        slotMinutes: 30,
      },
      {
        id: "doc-2",
        name: "Dr. Sofia Morales",
        department: "Neurology",
        specialization: "Clinical Neurologist",
        phone: "555-0202",
        email: "s.morales@medicare.local",
        fee: 180,
        scheduleDays: ["Mon", "Wed", "Fri", "Sat"],
        startTime: "10:00",
        endTime: "18:00",
        slotMinutes: 30,
      },
      {
        id: "doc-3",
        name: "Dr. Hannah Brooks",
        department: "Pediatrics",
        specialization: "Pediatric Specialist",
        phone: "555-0203",
        email: "h.brooks@medicare.local",
        fee: 110,
        scheduleDays: ["Tue", "Wed", "Thu", "Fri", "Sat"],
        startTime: "08:30",
        endTime: "16:30",
        slotMinutes: 30,
      },
      {
        id: "doc-4",
        name: "Dr. Daniel Kim",
        department: "Orthopedics",
        specialization: "Joint & Spine Surgeon",
        phone: "555-0204",
        email: "d.kim@medicare.local",
        fee: 165,
        scheduleDays: ["Mon", "Tue", "Thu", "Fri"],
        startTime: "09:00",
        endTime: "16:00",
        slotMinutes: 30,
      },
      {
        id: "doc-5",
        name: "Dr. Rachel Foster",
        department: "General Medicine",
        specialization: "Internal Medicine Physician",
        phone: "555-0205",
        email: "r.foster@medicare.local",
        fee: 95,
        scheduleDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        startTime: "08:00",
        endTime: "20:00",
        slotMinutes: 30,
      },
    ];

    const patients = [
      {
        id: "pat-1",
        name: "Liam Anderson",
        age: 34,
        gender: "Male",
        phone: "555-0101",
        email: "patient@medicare.local",
        bloodGroup: "O+",
        address: "412 Oakwood Ave, Riverdale",
        emergencyContact: "Claire Anderson (555-0191)",
        notes: "Mild seasonal asthma. No known drug allergies.",
        registeredAt: offsetDateISO(-45),
      },
      {
        id: "pat-2",
        name: "Emma Rodriguez",
        age: 52,
        gender: "Female",
        phone: "555-0102",
        email: "emma.r@example.com",
        bloodGroup: "A+",
        address: "88 Maple Street, Brookside",
        emergencyContact: "Carlos Rodriguez (555-0192)",
        notes: "History of hypertension. Currently admitted for cardiac monitoring.",
        registeredAt: offsetDateISO(-30),
      },
      {
        id: "pat-3",
        name: "Noah Takahashi",
        age: 9,
        gender: "Male",
        phone: "555-0103",
        email: "takahashi.family@example.com",
        bloodGroup: "B+",
        address: "19 Pine Ridge Rd, Westview",
        emergencyContact: "Yuki Takahashi (555-0193)",
        notes: "Routine pediatric checkups and immunizations.",
        registeredAt: offsetDateISO(-21),
      },
      {
        id: "pat-4",
        name: "Grace Okafor",
        age: 41,
        gender: "Female",
        phone: "555-0104",
        email: "grace.okafor@example.com",
        bloodGroup: "AB+",
        address: "204 Cedar Blvd, Midtown",
        emergencyContact: "Samuel Okafor (555-0194)",
        notes: "Migraine episodes; sensitive to bright fluorescent light.",
        registeredAt: offsetDateISO(-18),
      },
      {
        id: "pat-5",
        name: "Ethan Campbell",
        age: 63,
        gender: "Male",
        phone: "555-0105",
        email: "ethan.c@example.com",
        bloodGroup: "O-",
        address: "735 Harbor Dr, Eastport",
        emergencyContact: "Nora Campbell (555-0195)",
        notes: "Post-op knee replacement recovery.",
        registeredAt: offsetDateISO(-10),
      },
      {
        id: "pat-6",
        name: "Zara Ahmed",
        age: 27,
        gender: "Female",
        phone: "555-0106",
        email: "zara.ahmed@example.com",
        bloodGroup: "A-",
        address: "61 Willow Lane, Northgate",
        emergencyContact: "Tariq Ahmed (555-0196)",
        notes: "Penicillin allergy. Annual wellness check.",
        registeredAt: offsetDateISO(-5),
      },
    ];

    const appointments = [
      { id: "apt-1", patientId: "pat-1", doctorId: "doc-1", date: offsetDateISO(-6), time: "10:00", reason: "Chest tightness & ECG check", status: "Completed", createdAt: offsetDateISO(-10) },
      { id: "apt-2", patientId: "pat-4", doctorId: "doc-2", date: offsetDateISO(-3), time: "11:30", reason: "Recurring migraine follow-up", status: "Completed", createdAt: offsetDateISO(-7) },
      { id: "apt-3", patientId: "pat-2", doctorId: "doc-1", date: offsetDateISO(-2), time: "09:30", reason: "Blood pressure evaluation", status: "Completed", createdAt: offsetDateISO(-6) },
      { id: "apt-4", patientId: "pat-6", doctorId: "doc-5", date: today, time: "10:30", reason: "Fatigue and lab review", status: "Pending", createdAt: offsetDateISO(-2) },
      { id: "apt-5", patientId: "pat-3", doctorId: "doc-5", date: today, time: "13:00", reason: "Seasonal fever checkup", status: "Pending", createdAt: offsetDateISO(-1) },
      { id: "apt-6", patientId: "pat-1", doctorId: "doc-1", date: doc1Next, time: "14:00", reason: "Cardiology follow-up", status: "Pending", createdAt: today },
      { id: "apt-7", patientId: "pat-4", doctorId: "doc-2", date: doc2Next, time: "15:00", reason: "Neurology consultation", status: "Pending", createdAt: today },
      { id: "apt-8", patientId: "pat-3", doctorId: "doc-3", date: doc3Next, time: "09:30", reason: "Vaccination appointment", status: "Cancelled", createdAt: offsetDateISO(-4) },
    ];

    const prescriptions = [
      {
        id: "rx-1",
        appointmentId: "apt-1",
        patientId: "pat-1",
        doctorId: "doc-1",
        date: offsetDateISO(-6),
        diagnosis: "Mild stress-induced palpitations; normal ECG",
        medicines: [
          { name: "Magnesium Glycinate", dosage: "200 mg", frequency: "Once nightly", duration: "30 days" },
          { name: "Propranolol", dosage: "10 mg", frequency: "As needed", duration: "14 days" },
        ],
        advice: "Reduce caffeine intake, maintain 7–8 hours of sleep, and monitor resting heart rate daily.",
      },
      {
        id: "rx-2",
        appointmentId: "apt-2",
        patientId: "pat-4",
        doctorId: "doc-2",
        date: offsetDateISO(-3),
        diagnosis: "Chronic migraine without aura",
        medicines: [
          { name: "Sumatriptan", dosage: "50 mg", frequency: "At onset (max 2/day)", duration: "As needed" },
          { name: "Riboflavin (B2)", dosage: "400 mg", frequency: "Once daily", duration: "60 days" },
        ],
        advice: "Keep a headache trigger diary, stay hydrated, and take screen breaks every 45 minutes.",
      },
      {
        id: "rx-3",
        appointmentId: "apt-3",
        patientId: "pat-2",
        doctorId: "doc-1",
        date: offsetDateISO(-2),
        diagnosis: "Stage 2 Hypertension",
        medicines: [
          { name: "Amlodipine", dosage: "5 mg", frequency: "Once daily (morning)", duration: "30 days" },
          { name: "Losartan", dosage: "50 mg", frequency: "Once daily (evening)", duration: "30 days" },
        ],
        advice: "Follow a low-sodium diet (< 2g/day). Check BP twice daily and report dizziness.",
      },
    ];

    const wards = [
      {
        id: "ward-gen",
        name: "General Ward",
        type: "General",
        dailyRate: 120,
        beds: [
          { id: "bed-g1", label: "G-101", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-g2", label: "G-102", status: "Occupied", patientId: "pat-5", admittedAt: offsetDateISO(-4) },
          { id: "bed-g3", label: "G-103", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-g4", label: "G-104", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-g5", label: "G-105", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-g6", label: "G-106", status: "Available", patientId: null, admittedAt: null },
        ],
      },
      {
        id: "ward-icu",
        name: "Intensive Care Unit (ICU)",
        type: "ICU",
        dailyRate: 450,
        beds: [
          { id: "bed-i1", label: "ICU-01", status: "Occupied", patientId: "pat-2", admittedAt: offsetDateISO(-2) },
          { id: "bed-i2", label: "ICU-02", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-i3", label: "ICU-03", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-i4", label: "ICU-04", status: "Available", patientId: null, admittedAt: null },
        ],
      },
      {
        id: "ward-priv",
        name: "Private Wing",
        type: "Private",
        dailyRate: 280,
        beds: [
          { id: "bed-p1", label: "P-201", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-p2", label: "P-202", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-p3", label: "P-203", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-p4", label: "P-204", status: "Available", patientId: null, admittedAt: null },
        ],
      },
      {
        id: "ward-ped",
        name: "Pediatric Ward",
        type: "Pediatric",
        dailyRate: 150,
        beds: [
          { id: "bed-k1", label: "PD-301", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-k2", label: "PD-302", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-k3", label: "PD-303", status: "Available", patientId: null, admittedAt: null },
          { id: "bed-k4", label: "PD-304", status: "Available", patientId: null, admittedAt: null },
        ],
      },
    ];

    const bills = [
      {
        id: "bill-1001",
        patientId: "pat-1",
        date: offsetDateISO(-6),
        consultationFee: 150,
        bedDays: 0,
        bedRate: 0,
        bedCharge: 0,
        medicineCharge: 45,
        total: 195,
        status: "Paid",
        notes: "Cardiology consultation + ECG + initial supplements.",
        paidAt: offsetDateISO(-6),
      },
      {
        id: "bill-1002",
        patientId: "pat-1",
        date: today,
        consultationFee: 150,
        bedDays: 0,
        bedRate: 0,
        bedCharge: 0,
        medicineCharge: 28,
        total: 178,
        status: "Due",
        notes: "Follow-up cardiology appointment & prescription refill.",
        paidAt: null,
      },
      {
        id: "bill-1003",
        patientId: "pat-2",
        date: offsetDateISO(-2),
        consultationFee: 150,
        bedDays: 2,
        bedRate: 450,
        bedCharge: 900,
        medicineCharge: 120,
        total: 1170,
        status: "Due",
        notes: "ICU admission (2 days) & hypertension stabilization meds.",
        paidAt: null,
      },
      {
        id: "bill-1004",
        patientId: "pat-4",
        date: offsetDateISO(-3),
        consultationFee: 180,
        bedDays: 0,
        bedRate: 0,
        bedCharge: 0,
        medicineCharge: 64,
        total: 244,
        status: "Paid",
        notes: "Neurology consultation & migraine prophylaxis.",
        paidAt: offsetDateISO(-2),
      },
      {
        id: "bill-1005",
        patientId: "pat-5",
        date: offsetDateISO(-4),
        consultationFee: 165,
        bedDays: 4,
        bedRate: 120,
        bedCharge: 480,
        medicineCharge: 95,
        total: 740,
        status: "Paid",
        notes: "General Ward recovery stay (4 days) & pain management.",
        paidAt: offsetDateISO(-1),
      },
    ];

    return { users, doctors, patients, appointments, prescriptions, wards, bills };
  }

  function ensureInitialized() {
    if (localStorage.getItem(KEYS.initialized)) return;
    const seed = buildSeedData();
    Object.keys(seed).forEach((k) => write(KEYS[k], seed[k]));
    localStorage.setItem(KEYS.initialized, "1");
  }

  function resetDemoData() {
    const currentTheme = localStorage.getItem(KEYS.theme) || "light";
    const session = getSession();
    const seed = buildSeedData();
    Object.keys(seed).forEach((k) => write(KEYS[k], seed[k]));
    localStorage.setItem(KEYS.initialized, "1");
    localStorage.setItem(KEYS.theme, currentTheme);
    if (session) write(KEYS.session, session);
  }

  // --------------------------------------------------------------------------
  // Theme
  // --------------------------------------------------------------------------
  function getTheme() {
    return localStorage.getItem(KEYS.theme) || "light";
  }

  function applyTheme(theme) {
    const val = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", val);
    localStorage.setItem(KEYS.theme, val);
    const btn = document.getElementById("themeToggleBtn");
    if (btn) {
      btn.innerHTML = val === "dark" ? ICONS.sun : ICONS.moon;
      btn.title = val === "dark" ? "Switch to light mode" : "Switch to dark mode";
    }
  }

  function toggleTheme() {
    applyTheme(getTheme() === "dark" ? "light" : "dark");
  }

  // --------------------------------------------------------------------------
  // Auth & Role Guards
  // --------------------------------------------------------------------------
  function getSession() {
    return read(KEYS.session, null);
  }

  function login(email, password) {
    ensureInitialized();
    const users = read(KEYS.users, []);
    const user = users.find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
    );
    if (!user) return null;
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorId: user.doctorId || null,
      patientId: user.patientId || null,
    };
    write(KEYS.session, safeUser);
    return safeUser;
  }

  function logout() {
    localStorage.removeItem(KEYS.session);
    window.location.href = "index.html";
  }

  function requireAuth(allowedRoles) {
    ensureInitialized();
    const session = getSession();
    if (!session) {
      window.location.href = "index.html";
      return null;
    }
    if (Array.isArray(allowedRoles) && !allowedRoles.includes(session.role)) {
      window.location.href = session.role === "patient" ? "patient-portal.html" : "dashboard.html";
      return null;
    }
    return session;
  }

  // --------------------------------------------------------------------------
  // Entity Helpers
  // --------------------------------------------------------------------------
  function getAll(entity) {
    ensureInitialized();
    return read(KEYS[entity], []);
  }

  function setAll(entity, items) {
    write(KEYS[entity], items);
  }

  function getById(entity, id) {
    return getAll(entity).find((item) => item.id === id) || null;
  }

  function getPatientName(id) {
    const p = getById("patients", id);
    return p ? p.name : "Unknown Patient";
  }

  function getDoctorName(id) {
    const d = getById("doctors", id);
    return d ? d.name : "Unknown Doctor";
  }

  // --------------------------------------------------------------------------
  // Business Rules
  // --------------------------------------------------------------------------
  function validateAppointmentRule({ doctorId, date, time, excludeId }) {
    const doctor = getById("doctors", doctorId);
    if (!doctor) {
      return { valid: false, message: "Please select a valid doctor." };
    }
    if (!date || !time) {
      return { valid: false, message: "Date and time are required." };
    }
    if (!isFutureDateTime(date, time)) {
      return { valid: false, message: "Appointments cannot be scheduled in the past." };
    }
    const weekday = getWeekdayShort(date);
    if (!doctor.scheduleDays.includes(weekday)) {
      return {
        valid: false,
        message: `${doctor.name} is not available on ${weekday}s. Available days: ${doctor.scheduleDays.join(", ")}.`,
      };
    }
    if (time < doctor.startTime || time >= doctor.endTime) {
      return {
        valid: false,
        message: `${doctor.name}'s working hours are ${formatTime(doctor.startTime)} to ${formatTime(doctor.endTime)}.`,
      };
    }
    const appointments = getAll("appointments");
    const conflict = appointments.find(
      (a) =>
        a.id !== excludeId &&
        a.doctorId === doctorId &&
        a.date === date &&
        a.time === time &&
        a.status !== "Cancelled"
    );
    if (conflict) {
      return {
        valid: false,
        message: `${doctor.name} already has an appointment on ${formatDate(date)} at ${formatTime(time)}.`,
      };
    }
    return { valid: true };
  }

  function getPatientDueBills(patientId) {
    return getAll("bills").filter((b) => b.patientId === patientId && b.status === "Due");
  }

  function calculateBillTotal(consultationFee, bedDays, bedRate, medicineCharge) {
    const consult = Math.max(0, Number(consultationFee) || 0);
    const days = Math.max(0, Number(bedDays) || 0);
    const rate = Math.max(0, Number(bedRate) || 0);
    const bedCharge = days * rate;
    const med = Math.max(0, Number(medicineCharge) || 0);
    const total = consult + bedCharge + med;
    return { consultationFee: consult, bedDays: days, bedRate: rate, bedCharge, medicineCharge: med, total };
  }

  // --------------------------------------------------------------------------
  // Modals, Confirm Dialog, Toasts & Print
  // --------------------------------------------------------------------------
  function ensureGlobalOverlays() {
    if (!document.getElementById("toastContainer")) {
      const tc = document.createElement("div");
      tc.id = "toastContainer";
      tc.className = "toast-container";
      document.body.appendChild(tc);
    }
    if (!document.getElementById("printArea")) {
      const pa = document.createElement("div");
      pa.id = "printArea";
      document.body.appendChild(pa);
    }
    if (!document.getElementById("hmsConfirmModal")) {
      const cm = document.createElement("div");
      cm.id = "hmsConfirmModal";
      cm.className = "modal-backdrop";
      cm.innerHTML = `
        <div class="modal modal-sm" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3 class="modal-title" id="hmsConfirmTitle">Confirm Action</h3>
            <button type="button" class="modal-close" id="hmsConfirmClose" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="modal-body">
            <p id="hmsConfirmMessage" class="text-secondary"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" id="hmsConfirmCancel">Cancel</button>
            <button type="button" class="btn btn-danger" id="hmsConfirmOk">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(cm);
    }
  }

  function toast(message, type) {
    ensureGlobalOverlays();
    const container = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = `toast ${type || "info"}`;
    el.innerHTML = `<span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(20px)";
      el.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  }

  function confirmDialog({ title, message, confirmText, danger }) {
    ensureGlobalOverlays();
    return new Promise((resolve) => {
      const modal = document.getElementById("hmsConfirmModal");
      const titleEl = document.getElementById("hmsConfirmTitle");
      const msgEl = document.getElementById("hmsConfirmMessage");
      const okBtn = document.getElementById("hmsConfirmOk");
      const cancelBtn = document.getElementById("hmsConfirmCancel");
      const closeBtn = document.getElementById("hmsConfirmClose");

      titleEl.textContent = title || "Confirm Action";
      msgEl.textContent = message || "Are you sure you want to continue?";
      okBtn.textContent = confirmText || "Delete";
      okBtn.className = danger === false ? "btn btn-primary" : "btn btn-danger";

      const cleanup = (result) => {
        modal.classList.remove("open");
        okBtn.onclick = null;
        cancelBtn.onclick = null;
        closeBtn.onclick = null;
        modal.onclick = null;
        resolve(result);
      };

      okBtn.onclick = () => cleanup(true);
      cancelBtn.onclick = () => cleanup(false);
      closeBtn.onclick = () => cleanup(false);
      modal.onclick = (e) => {
        if (e.target === modal) cleanup(false);
      };

      modal.classList.add("open");
    });
  }

  function printHtml(htmlContent) {
    ensureGlobalOverlays();
    const pa = document.getElementById("printArea");
    pa.innerHTML = htmlContent;
    window.print();
  }

  // --------------------------------------------------------------------------
  // Shared Layout Renderer (Sidebar + Topbar)
  // --------------------------------------------------------------------------
  function initAppLayout(pageKey, pageTitle, pageSubtitle, allowedRoles) {
    applyTheme(getTheme());
    const session = requireAuth(allowedRoles);
    if (!session) return null;

    ensureGlobalOverlays();

    const sidebarEl = document.getElementById("sidebar");
    const topbarEl = document.getElementById("topbar");

    if (sidebarEl) {
      const linksHtml = NAV_ITEMS.filter((item) => item.roles.includes(session.role))
        .map(
          (item) => `
          <a href="${item.href}" class="nav-link ${item.key === pageKey ? "active" : ""}">
            ${item.icon}
            <span>${escapeHtml(item.label)}</span>
          </a>`
        )
        .join("");

      sidebarEl.innerHTML = `
        <div class="sidebar-brand">
          <div class="brand-icon">${ICONS.logo}</div>
          <div>
            <span class="brand-title">MediCare HMS</span>
            <span class="brand-sub">Hospital Management</span>
          </div>
        </div>
        <nav class="sidebar-nav">
          <div class="sidebar-section-label">Navigation</div>
          ${linksHtml}
        </nav>
        <div class="sidebar-footer">
          <button type="button" class="sidebar-reset-btn" id="resetDemoBtn">
            ${ICONS.refresh}
            <span>Reset Demo Data</span>
          </button>
        </div>
      `;
    }

    if (topbarEl) {
      topbarEl.innerHTML = `
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu">
            ${ICONS.menu}
          </button>
          <div>
            <h1 class="page-title">${escapeHtml(pageTitle)}</h1>
            <p class="page-subtitle">${escapeHtml(pageSubtitle || "")}</p>
          </div>
        </div>
        <div class="topbar-right">
          <button type="button" class="btn btn-icon" id="themeToggleBtn" aria-label="Toggle theme">
            ${getTheme() === "dark" ? ICONS.sun : ICONS.moon}
          </button>
          <div class="user-chip">
            <div class="avatar">${escapeHtml(initials(session.name))}</div>
            <div class="user-chip-info">
              <span class="user-chip-name">${escapeHtml(session.name)}</span>
              <span class="user-chip-role">${escapeHtml(session.role)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="logoutBtn" title="Sign out">
            ${ICONS.logout}
            <span>Logout</span>
          </button>
        </div>
      `;
    }

    let backdrop = document.getElementById("sidebarBackdrop");
    if (!backdrop && sidebarEl) {
      backdrop = document.createElement("div");
      backdrop.id = "sidebarBackdrop";
      backdrop.className = "sidebar-backdrop";
      document.body.appendChild(backdrop);
    }

    const mobileBtn = document.getElementById("mobileMenuBtn");
    if (mobileBtn && sidebarEl && backdrop) {
      mobileBtn.addEventListener("click", () => {
        sidebarEl.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", () => {
        sidebarEl.classList.remove("open");
        backdrop.classList.remove("open");
      });
    }

    const themeBtn = document.getElementById("themeToggleBtn");
    if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", logout);

    const resetBtn = document.getElementById("resetDemoBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        const ok = await confirmDialog({
          title: "Reset Demo Data",
          message: "This will restore all patients, doctors, appointments, prescriptions, wards, and bills back to the original fictional sample dataset.",
          confirmText: "Reset Data",
          danger: true,
        });
        if (ok) {
          resetDemoData();
          toast("Demo data has been restored.", "success");
          setTimeout(() => window.location.reload(), 400);
        }
      });
    }

    // Close modals on backdrop click or data-close attribute
    document.addEventListener("click", (e) => {
      if (e.target.classList && e.target.classList.contains("modal-backdrop")) {
        e.target.classList.remove("open");
      }
      const closer = e.target.closest("[data-close-modal]");
      if (closer) {
        closeModal(closer.getAttribute("data-close-modal"));
      }
    });

    return session;
  }

  // Expose global API
  window.HMS = {
    KEYS,
    ICONS,
    ensureInitialized,
    resetDemoData,
    getTheme,
    applyTheme,
    toggleTheme,
    getSession,
    login,
    logout,
    requireAuth,
    getAll,
    setAll,
    getById,
    getPatientName,
    getDoctorName,
    todayISO,
    offsetDateISO,
    getWeekdayShort,
    formatDate,
    formatTime,
    formatCurrency,
    isFutureDateTime,
    escapeHtml,
    initials,
    generateId,
    validateAppointmentRule,
    getPatientDueBills,
    calculateBillTotal,
    toast,
    openModal,
    closeModal,
    confirmDialog,
    printHtml,
    initAppLayout,
  };

  // Apply saved theme immediately on script load to minimize flash
  applyTheme(getTheme());
  ensureInitialized();
})();
