/* ==========================================================================
   Patients Module — CRUD, Search, Filter & Medical History
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "patients",
    "Patients",
    "Register, manage records, and review medical history",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const canCreateEdit = session.role === "admin" || session.role === "receptionist";
  const canDelete = session.role === "admin";

  const addBtn = document.getElementById("addPatientBtn");
  if (!canCreateEdit) addBtn.classList.add("hidden");

  const searchInput = document.getElementById("patientSearch");
  const genderFilter = document.getElementById("genderFilter");
  const tableWrap = document.getElementById("patientsTableWrap");
  const form = document.getElementById("patientForm");
  const formError = document.getElementById("patientFormError");

  function renderPatients() {
    const query = searchInput.value.trim().toLowerCase();
    const gender = genderFilter.value;
    const wards = HMS.getAll("wards");
    const patients = HMS.getAll("patients").filter((p) => {
      if (gender && p.gender !== gender) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        (p.phone || "").toLowerCase().includes(query) ||
        (p.email || "").toLowerCase().includes(query) ||
        (p.bloodGroup || "").toLowerCase().includes(query)
      );
    });

    if (!patients.length) {
      tableWrap.innerHTML = `<div class="empty-state"><p>No patients match your search criteria.</p></div>`;
      return;
    }

    const admittedMap = {};
    wards.forEach((w) =>
      w.beds.forEach((b) => {
        if (b.status === "Occupied" && b.patientId) {
          admittedMap[b.patientId] = `${w.name} (${b.label})`;
        }
      })
    );

    tableWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Age / Gender</th>
            <th>Blood</th>
            <th>Contact</th>
            <th>Status</th>
            <th>Registered</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${patients
            .map((p) => {
              const bedInfo = admittedMap[p.id];
              return `
                <tr>
                  <td>
                    <div class="font-semibold">${HMS.escapeHtml(p.name)}</div>
                    <div class="text-xs text-muted">${HMS.escapeHtml(p.id.toUpperCase())}</div>
                  </td>
                  <td>${HMS.escapeHtml(p.age)} yrs / ${HMS.escapeHtml(p.gender)}</td>
                  <td><span class="badge badge-teal badge-no-dot">${HMS.escapeHtml(p.bloodGroup)}</span></td>
                  <td>
                    <div>${HMS.escapeHtml(p.phone)}</div>
                    <div class="text-xs text-muted">${HMS.escapeHtml(p.email || "—")}</div>
                  </td>
                  <td>
                    ${
                      bedInfo
                        ? `<span class="badge badge-warning" title="${HMS.escapeHtml(bedInfo)}">Admitted</span>`
                        : `<span class="badge badge-info">Outpatient</span>`
                    }
                  </td>
                  <td class="text-muted">${HMS.formatDate(p.registeredAt)}</td>
                  <td>
                    <div class="flex justify-end gap-2">
                      <button type="button" class="btn btn-outline btn-sm" data-history="${p.id}" title="View medical history">
                        ${HMS.ICONS.eye} History
                      </button>
                      ${
                        canCreateEdit
                          ? `<button type="button" class="btn btn-secondary btn-icon-sm" data-edit="${p.id}" title="Edit patient">${HMS.ICONS.edit}</button>`
                          : ""
                      }
                      ${
                        canDelete
                          ? `<button type="button" class="btn btn-outline btn-icon-sm text-danger" data-delete="${p.id}" title="Delete patient">${HMS.ICONS.trash}</button>`
                          : ""
                      }
                    </div>
                  </td>
                </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    `;
  }

  function openPatientModal(patient) {
    formError.classList.add("hidden");
    form.reset();
    document.getElementById("patientId").value = patient ? patient.id : "";
    document.getElementById("patientModalTitle").textContent = patient ? "Edit Patient" : "Register Patient";
    if (patient) {
      document.getElementById("pName").value = patient.name || "";
      document.getElementById("pAge").value = patient.age ?? "";
      document.getElementById("pGender").value = patient.gender || "";
      document.getElementById("pBlood").value = patient.bloodGroup || "";
      document.getElementById("pPhone").value = patient.phone || "";
      document.getElementById("pEmail").value = patient.email || "";
      document.getElementById("pAddress").value = patient.address || "";
      document.getElementById("pEmergency").value = patient.emergencyContact || "";
      document.getElementById("pNotes").value = patient.notes || "";
    }
    HMS.openModal("patientModal");
  }

  function openHistoryModal(patientId) {
    const patient = HMS.getById("patients", patientId);
    if (!patient) return;
    const appts = HMS.getAll("appointments").filter((a) => a.patientId === patientId);
    const rxs = HMS.getAll("prescriptions").filter((r) => r.patientId === patientId);
    const bills = HMS.getAll("bills").filter((b) => b.patientId === patientId);

    document.getElementById("historyModalTitle").textContent = `Medical History — ${patient.name}`;

    const badgeMap = {
      Pending: "badge-warning",
      Completed: "badge-success",
      Cancelled: "badge-danger",
      Paid: "badge-success",
      Due: "badge-danger",
    };

    document.getElementById("historyModalBody").innerHTML = `
      <div class="bill-summary-box mb-4">
        <div class="flex justify-between flex-wrap gap-3">
          <div><strong>Age / Gender:</strong> ${HMS.escapeHtml(patient.age)} / ${HMS.escapeHtml(patient.gender)}</div>
          <div><strong>Blood Group:</strong> ${HMS.escapeHtml(patient.bloodGroup)}</div>
          <div><strong>Phone:</strong> ${HMS.escapeHtml(patient.phone)}</div>
        </div>
        <div class="text-sm text-secondary"><strong>Address:</strong> ${HMS.escapeHtml(patient.address || "—")}</div>
        <div class="text-sm text-secondary"><strong>Emergency Contact:</strong> ${HMS.escapeHtml(patient.emergencyContact || "—")}</div>
        <div class="text-sm"><strong>Medical Notes:</strong> ${HMS.escapeHtml(patient.notes || "No notes recorded.")}</div>
      </div>

      <h4 class="font-bold mb-2">Appointments (${appts.length})</h4>
      ${
        appts.length
          ? `<div class="table-wrap mb-4">
              <table>
                <thead><tr><th>Date</th><th>Time</th><th>Doctor</th><th>Reason</th><th>Status</th></tr></thead>
                <tbody>
                  ${appts
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map(
                      (a) => `<tr>
                        <td>${HMS.formatDate(a.date)}</td>
                        <td>${HMS.formatTime(a.time)}</td>
                        <td>${HMS.escapeHtml(HMS.getDoctorName(a.doctorId))}</td>
                        <td>${HMS.escapeHtml(a.reason || "—")}</td>
                        <td><span class="badge ${badgeMap[a.status] || "badge-info"}">${HMS.escapeHtml(a.status)}</span></td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
          : `<p class="text-muted text-sm mb-4">No appointments on record.</p>`
      }

      <h4 class="font-bold mb-2">Prescriptions (${rxs.length})</h4>
      ${
        rxs.length
          ? `<div class="flex-col gap-2 mb-4">
              ${rxs
                .map(
                  (r) => `
                  <div style="border:1px solid var(--border);border-radius:var(--radius);padding:12px;">
                    <div class="flex justify-between flex-wrap gap-2 mb-1">
                      <strong>${HMS.escapeHtml(r.diagnosis)}</strong>
                      <span class="text-xs text-muted">${HMS.formatDate(r.date)} · ${HMS.escapeHtml(HMS.getDoctorName(r.doctorId))}</span>
                    </div>
                    <div class="text-sm text-secondary">
                      ${r.medicines.map((m) => `${HMS.escapeHtml(m.name)} (${HMS.escapeHtml(m.dosage)}, ${HMS.escapeHtml(m.frequency)})`).join(" · ")}
                    </div>
                  </div>`
                )
                .join("")}
            </div>`
          : `<p class="text-muted text-sm mb-4">No prescriptions recorded.</p>`
      }

      <h4 class="font-bold mb-2">Billing Summary (${bills.length})</h4>
      ${
        bills.length
          ? `<div class="table-wrap">
              <table>
                <thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  ${bills
                    .map(
                      (b) => `<tr>
                        <td class="font-semibold">${HMS.escapeHtml(b.id.toUpperCase())}</td>
                        <td>${HMS.formatDate(b.date)}</td>
                        <td class="font-semibold">${HMS.formatCurrency(b.total)}</td>
                        <td><span class="badge ${badgeMap[b.status] || "badge-info"}">${HMS.escapeHtml(b.status)}</span></td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>`
          : `<p class="text-muted text-sm">No billing records found.</p>`
      }
    `;

    HMS.openModal("historyModal");
  }

  addBtn.addEventListener("click", () => openPatientModal(null));
  searchInput.addEventListener("input", renderPatients);
  genderFilter.addEventListener("change", renderPatients);

  tableWrap.addEventListener("click", async (e) => {
    const historyBtn = e.target.closest("[data-history]");
    if (historyBtn) {
      openHistoryModal(historyBtn.getAttribute("data-history"));
      return;
    }

    const editBtn = e.target.closest("[data-edit]");
    if (editBtn) {
      const p = HMS.getById("patients", editBtn.getAttribute("data-edit"));
      if (p) openPatientModal(p);
      return;
    }

    const deleteBtn = e.target.closest("[data-delete]");
    if (deleteBtn) {
      const id = deleteBtn.getAttribute("data-delete");
      const p = HMS.getById("patients", id);
      if (!p) return;
      const ok = await HMS.confirmDialog({
        title: "Delete Patient",
        message: `Are you sure you want to permanently remove ${p.name} from the patient registry?`,
        confirmText: "Delete Patient",
        danger: true,
      });
      if (!ok) return;
      const updated = HMS.getAll("patients").filter((item) => item.id !== id);
      HMS.setAll("patients", updated);
      HMS.toast(`Patient "${p.name}" deleted.`, "success");
      renderPatients();
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const id = document.getElementById("patientId").value;
    const name = document.getElementById("pName").value.trim();
    const ageVal = document.getElementById("pAge").value;
    const age = Number(ageVal);
    const gender = document.getElementById("pGender").value;
    const bloodGroup = document.getElementById("pBlood").value;
    const phone = document.getElementById("pPhone").value.trim();
    const email = document.getElementById("pEmail").value.trim();
    const address = document.getElementById("pAddress").value.trim();
    const emergencyContact = document.getElementById("pEmergency").value.trim();
    const notes = document.getElementById("pNotes").value.trim();

    if (!name || ageVal === "" || isNaN(age) || age < 0 || age > 130 || !gender || !bloodGroup || !phone) {
      formError.textContent = "Please complete all required fields (*) with valid values.";
      formError.classList.remove("hidden");
      return;
    }

    const patients = HMS.getAll("patients");
    if (id) {
      const idx = patients.findIndex((p) => p.id === id);
      if (idx !== -1) {
        patients[idx] = { ...patients[idx], name, age, gender, bloodGroup, phone, email, address, emergencyContact, notes };
        HMS.setAll("patients", patients);
        HMS.toast(`Updated record for ${name}.`, "success");
      }
    } else {
      patients.unshift({
        id: HMS.generateId("pat"),
        name,
        age,
        gender,
        bloodGroup,
        phone,
        email,
        address,
        emergencyContact,
        notes,
        registeredAt: HMS.todayISO(),
      });
      HMS.setAll("patients", patients);
      HMS.toast(`Registered patient ${name}.`, "success");
    }

    HMS.closeModal("patientModal");
    renderPatients();
  });

  renderPatients();
})();
