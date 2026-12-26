/* ==========================================================================
   Appointments Module — Book, Reschedule, Cancel & Business Rules
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "appointments",
    "Appointments",
    "Schedule visits with automatic conflict and working-hours checks",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const isDoctor = session.role === "doctor";
  const searchInput = document.getElementById("apptSearch");
  const statusFilter = document.getElementById("statusFilter");
  const dateFilter = document.getElementById("dateFilter");
  const tableWrap = document.getElementById("appointmentsTableWrap");
  const bookBtn = document.getElementById("bookApptBtn");
  const form = document.getElementById("apptForm");
  const formError = document.getElementById("apptFormError");
  const scheduleHint = document.getElementById("doctorScheduleHint");
  const aPatient = document.getElementById("aPatient");
  const aDoctor = document.getElementById("aDoctor");
  const aDate = document.getElementById("aDate");
  const aTime = document.getElementById("aTime");

  const statusBadge = {
    Pending: "badge-warning",
    Completed: "badge-success",
    Cancelled: "badge-danger",
  };

  function populateSelects() {
    const patients = HMS.getAll("patients");
    const doctors = HMS.getAll("doctors");
    aPatient.innerHTML =
      `<option value="">Select patient</option>` +
      patients.map((p) => `<option value="${p.id}">${HMS.escapeHtml(p.name)}</option>`).join("");
    aDoctor.innerHTML =
      `<option value="">Select doctor</option>` +
      doctors
        .map((d) => `<option value="${d.id}">${HMS.escapeHtml(d.name)} (${HMS.escapeHtml(d.department)})</option>`)
        .join("");
  }

  function updateScheduleHint() {
    const doc = HMS.getById("doctors", aDoctor.value);
    if (!doc) {
      scheduleHint.classList.add("hidden");
      return;
    }
    scheduleHint.innerHTML = `<span><strong>${HMS.escapeHtml(doc.name)}</strong> is available <strong>${HMS.escapeHtml(
      doc.scheduleDays.join(", ")
    )}</strong> from <strong>${HMS.formatTime(doc.startTime)}</strong> to <strong>${HMS.formatTime(
      doc.endTime
    )}</strong> · Fee: <strong>${HMS.formatCurrency(doc.fee)}</strong></span>`;
    scheduleHint.classList.remove("hidden");
  }

  function renderAppointments() {
    const q = searchInput.value.trim().toLowerCase();
    const status = statusFilter.value;
    const dateVal = dateFilter.value;

    let items = HMS.getAll("appointments");
    if (isDoctor && session.doctorId) {
      items = items.filter((a) => a.doctorId === session.doctorId);
    }

    items = items
      .filter((a) => {
        if (status && a.status !== status) return false;
        if (dateVal && a.date !== dateVal) return false;
        if (!q) return true;
        return (
          HMS.getPatientName(a.patientId).toLowerCase().includes(q) ||
          HMS.getDoctorName(a.doctorId).toLowerCase().includes(q) ||
          (a.reason || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    if (!items.length) {
      tableWrap.innerHTML = `<div class="empty-state"><p>No appointments found.</p></div>`;
      return;
    }

    tableWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Date &amp; Time</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Reason</th>
            <th>Status</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (a) => `
              <tr>
                <td>
                  <div class="font-semibold">${HMS.formatDate(a.date)}</div>
                  <div class="text-xs text-muted">${HMS.formatTime(a.time)} (${HMS.getWeekdayShort(a.date)})</div>
                </td>
                <td class="font-semibold">${HMS.escapeHtml(HMS.getPatientName(a.patientId))}</td>
                <td class="text-secondary">${HMS.escapeHtml(HMS.getDoctorName(a.doctorId))}</td>
                <td>${HMS.escapeHtml(a.reason || "—")}</td>
                <td><span class="badge ${statusBadge[a.status] || "badge-info"}">${HMS.escapeHtml(a.status)}</span></td>
                <td>
                  <div class="flex justify-end gap-2">
                    ${
                      a.status === "Pending"
                        ? `<button type="button" class="btn btn-success btn-sm" data-complete="${a.id}" title="Mark completed">Complete</button>
                           <button type="button" class="btn btn-outline btn-sm" data-reschedule="${a.id}" title="Reschedule">Reschedule</button>
                           <button type="button" class="btn btn-outline btn-sm text-danger" data-cancel="${a.id}" title="Cancel appointment">Cancel</button>`
                        : `<span class="text-xs text-muted">No actions</span>`
                    }
                  </div>
                </td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function openApptModal(appt, preselectedDoctorId) {
    populateSelects();
    formError.classList.add("hidden");
    form.reset();
    document.getElementById("apptId").value = appt ? appt.id : "";
    document.getElementById("apptModalTitle").textContent = appt ? "Reschedule Appointment" : "Book Appointment";
    document.getElementById("saveApptBtn").textContent = appt ? "Save Changes" : "Confirm Appointment";
    aDate.min = HMS.todayISO();

    if (appt) {
      aPatient.value = appt.patientId;
      aPatient.disabled = true;
      aDoctor.value = appt.doctorId;
      aDoctor.disabled = true;
      aDate.value = appt.date;
      aTime.value = appt.time;
      document.getElementById("aReason").value = appt.reason || "";
    } else {
      aPatient.disabled = false;
      aDoctor.disabled = false;
      if (preselectedDoctorId) aDoctor.value = preselectedDoctorId;
      else if (isDoctor && session.doctorId) aDoctor.value = session.doctorId;
      aDate.value = HMS.offsetDateISO(1);
      aTime.value = "10:00";
    }

    updateScheduleHint();
    HMS.openModal("apptModal");
  }

  bookBtn.addEventListener("click", () => openApptModal(null, null));
  aDoctor.addEventListener("change", updateScheduleHint);
  searchInput.addEventListener("input", renderAppointments);
  statusFilter.addEventListener("change", renderAppointments);
  dateFilter.addEventListener("change", renderAppointments);

  tableWrap.addEventListener("click", async (e) => {
    const completeBtn = e.target.closest("[data-complete]");
    if (completeBtn) {
      const id = completeBtn.getAttribute("data-complete");
      const list = HMS.getAll("appointments");
      const item = list.find((a) => a.id === id);
      if (item) {
        item.status = "Completed";
        HMS.setAll("appointments", list);
        HMS.toast("Appointment marked as Completed.", "success");
        renderAppointments();
      }
      return;
    }

    const reschedBtn = e.target.closest("[data-reschedule]");
    if (reschedBtn) {
      const appt = HMS.getById("appointments", reschedBtn.getAttribute("data-reschedule"));
      if (appt) openApptModal(appt, null);
      return;
    }

    const cancelBtn = e.target.closest("[data-cancel]");
    if (cancelBtn) {
      const id = cancelBtn.getAttribute("data-cancel");
      const ok = await HMS.confirmDialog({
        title: "Cancel Appointment",
        message: "Are you sure you want to cancel this appointment? The time slot will become available again.",
        confirmText: "Cancel Appointment",
        danger: true,
      });
      if (!ok) return;
      const list = HMS.getAll("appointments");
      const item = list.find((a) => a.id === id);
      if (item) {
        item.status = "Cancelled";
        HMS.setAll("appointments", list);
        HMS.toast("Appointment cancelled.", "warning");
        renderAppointments();
      }
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const id = document.getElementById("apptId").value;
    const patientId = aPatient.value;
    const doctorId = aDoctor.value;
    const date = aDate.value;
    const time = aTime.value;
    const reason = document.getElementById("aReason").value.trim();

    if (!patientId || !doctorId || !date || !time || !reason) {
      formError.textContent = "Please complete all required fields (*).";
      formError.classList.remove("hidden");
      return;
    }

    const check = HMS.validateAppointmentRule({ doctorId, date, time, excludeId: id || null });
    if (!check.valid) {
      formError.textContent = check.message;
      formError.classList.remove("hidden");
      return;
    }

    const list = HMS.getAll("appointments");
    if (id) {
      const idx = list.findIndex((a) => a.id === id);
      if (idx !== -1) {
        list[idx] = { ...list[idx], date, time, reason };
        HMS.setAll("appointments", list);
        HMS.toast("Appointment rescheduled successfully.", "success");
      }
    } else {
      list.unshift({
        id: HMS.generateId("apt"),
        patientId,
        doctorId,
        date,
        time,
        reason,
        status: "Pending",
        createdAt: HMS.todayISO(),
      });
      HMS.setAll("appointments", list);
      HMS.toast("Appointment booked successfully!", "success");
    }

    HMS.closeModal("apptModal");
    renderAppointments();
  });

  // Check URL query for preselected doctorId from doctors.html
  const params = new URLSearchParams(window.location.search);
  const queryDoc = params.get("doctorId");
  if (queryDoc) {
    openApptModal(null, queryDoc);
  }

  renderAppointments();
})();
