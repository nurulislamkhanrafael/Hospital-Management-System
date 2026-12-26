/* ==========================================================================
   Doctors Module — Directory, Departments, Schedules & Fees
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "doctors",
    "Doctors",
    "Departments, specializations, schedules, and consultation fees",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const isAdmin = session.role === "admin";
  const addBtn = document.getElementById("addDoctorBtn");
  if (!isAdmin) addBtn.classList.add("hidden");

  const searchInput = document.getElementById("doctorSearch");
  const deptFilter = document.getElementById("deptFilter");
  const grid = document.getElementById("doctorGrid");
  const form = document.getElementById("doctorForm");
  const formError = document.getElementById("doctorFormError");

  function populateDepartments() {
    const current = deptFilter.value;
    const depts = [...new Set(HMS.getAll("doctors").map((d) => d.department))].sort();
    deptFilter.innerHTML =
      `<option value="">All Departments</option>` +
      depts.map((d) => `<option value="${HMS.escapeHtml(d)}">${HMS.escapeHtml(d)}</option>`).join("");
    deptFilter.value = depts.includes(current) ? current : "";
  }

  function renderDoctors() {
    const q = searchInput.value.trim().toLowerCase();
    const dept = deptFilter.value;
    const doctors = HMS.getAll("doctors").filter((d) => {
      if (dept && d.department !== dept) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q)
      );
    });

    if (!doctors.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;"><div class="empty-state"><p>No doctors found matching your filter.</p></div></div>`;
      return;
    }

    grid.innerHTML = doctors
      .map(
        (d) => `
        <article class="doctor-card">
          <div class="flex items-center gap-3">
            <div class="doctor-avatar">${HMS.escapeHtml(HMS.initials(d.name))}</div>
            <div style="min-width:0;">
              <h3 style="font-size:15.5px;font-weight:700;">${HMS.escapeHtml(d.name)}</h3>
              <p class="text-xs text-muted">${HMS.escapeHtml(d.specialization)}</p>
              <span class="badge badge-teal badge-no-dot mt-1" style="margin-top:4px;">${HMS.escapeHtml(d.department)}</span>
            </div>
          </div>

          <div class="doctor-meta">
            <div class="doctor-meta-row">
              <span class="text-muted">Consultation Fee</span>
              <span class="font-bold text-primary">${HMS.formatCurrency(d.fee)}</span>
            </div>
            <div class="doctor-meta-row">
              <span class="text-muted">Hours</span>
              <span class="font-semibold">${HMS.formatTime(d.startTime)} – ${HMS.formatTime(d.endTime)}</span>
            </div>
            <div class="doctor-meta-row">
              <span class="text-muted">Days</span>
              <span class="font-semibold">${HMS.escapeHtml(d.scheduleDays.join(", "))}</span>
            </div>
            <div class="doctor-meta-row">
              <span class="text-muted">Phone</span>
              <span>${HMS.escapeHtml(d.phone)}</span>
            </div>
          </div>

          <div class="flex justify-between items-center gap-2" style="margin-top:auto;">
            <a href="appointments.html?doctorId=${encodeURIComponent(d.id)}" class="btn btn-outline btn-sm">Book Appointment</a>
            ${
              isAdmin
                ? `<div class="flex gap-1">
                    <button type="button" class="btn btn-secondary btn-icon-sm" data-edit="${d.id}" title="Edit doctor">${HMS.ICONS.edit}</button>
                    <button type="button" class="btn btn-outline btn-icon-sm text-danger" data-delete="${d.id}" title="Delete doctor">${HMS.ICONS.trash}</button>
                  </div>`
                : ""
            }
          </div>
        </article>`
      )
      .join("");
  }

  function openDoctorModal(doctor) {
    formError.classList.add("hidden");
    form.reset();
    document.getElementById("doctorId").value = doctor ? doctor.id : "";
    document.getElementById("doctorModalTitle").textContent = doctor ? "Edit Doctor" : "Add Doctor";
    const dayChecks = document.querySelectorAll("#dDays input[type='checkbox']");
    dayChecks.forEach((c) => {
      c.checked = doctor ? doctor.scheduleDays.includes(c.value) : ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(c.value);
    });
    if (doctor) {
      document.getElementById("dName").value = doctor.name;
      document.getElementById("dDepartment").value = doctor.department;
      document.getElementById("dSpec").value = doctor.specialization;
      document.getElementById("dPhone").value = doctor.phone;
      document.getElementById("dEmail").value = doctor.email || "";
      document.getElementById("dFee").value = doctor.fee;
      document.getElementById("dStart").value = doctor.startTime;
      document.getElementById("dEnd").value = doctor.endTime;
    } else {
      document.getElementById("dStart").value = "09:00";
      document.getElementById("dEnd").value = "17:00";
    }
    HMS.openModal("doctorModal");
  }

  addBtn.addEventListener("click", () => openDoctorModal(null));
  searchInput.addEventListener("input", renderDoctors);
  deptFilter.addEventListener("change", renderDoctors);

  grid.addEventListener("click", async (e) => {
    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const d = HMS.getById("doctors", editBtn.getAttribute("data-edit"));
      if (d) openDoctorModal(d);
      return;
    }
    const delBtn = e.target.closest("[data-delete]");
    if (delBtn) {
      const id = delBtn.getAttribute("data-delete");
      const d = HMS.getById("doctors", id);
      if (!d) return;
      const ok = await HMS.confirmDialog({
        title: "Remove Doctor",
        message: `Remove ${d.name} (${d.department}) from the directory?`,
        confirmText: "Remove",
        danger: true,
      });
      if (!ok) return;
      HMS.setAll("doctors", HMS.getAll("doctors").filter((item) => item.id !== id));
      HMS.toast(`${d.name} removed.`, "success");
      populateDepartments();
      renderDoctors();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const id = document.getElementById("doctorId").value;
    const name = document.getElementById("dName").value.trim();
    const department = document.getElementById("dDepartment").value.trim();
    const specialization = document.getElementById("dSpec").value.trim();
    const phone = document.getElementById("dPhone").value.trim();
    const email = document.getElementById("dEmail").value.trim();
    const fee = Number(document.getElementById("dFee").value);
    const startTime = document.getElementById("dStart").value;
    const endTime = document.getElementById("dEnd").value;
    const scheduleDays = Array.from(document.querySelectorAll("#dDays input:checked")).map((c) => c.value);

    if (!name || !department || !specialization || !phone || isNaN(fee) || fee < 0 || !startTime || !endTime) {
      formError.textContent = "Please fill out all required fields (*).";
      formError.classList.remove("hidden");
      return;
    }
    if (startTime >= endTime) {
      formError.textContent = "End time must be after start time.";
      formError.classList.remove("hidden");
      return;
    }
    if (!scheduleDays.length) {
      formError.textContent = "Select at least one available working day.";
      formError.classList.remove("hidden");
      return;
    }

    const doctors = HMS.getAll("doctors");
    if (id) {
      const idx = doctors.findIndex((d) => d.id === id);
      if (idx !== -1) {
        doctors[idx] = { ...doctors[idx], name, department, specialization, phone, email, fee, startTime, endTime, scheduleDays };
        HMS.setAll("doctors", doctors);
        HMS.toast(`Updated profile for ${name}.`, "success");
      }
    } else {
      doctors.push({
        id: HMS.generateId("doc"),
        name,
        department,
        specialization,
        phone,
        email,
        fee,
        startTime,
        endTime,
        scheduleDays,
        slotMinutes: 30,
      });
      HMS.setAll("doctors", doctors);
      HMS.toast(`Added ${name} to ${department}.`, "success");
    }

    HMS.closeModal("doctorModal");
    populateDepartments();
    renderDoctors();
  });

  populateDepartments();
  renderDoctors();
})();
