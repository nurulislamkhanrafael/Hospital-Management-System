/* ==========================================================================
   Wards & Beds Module — Visual Grid, Admit & Discharge with Due-Bill Block
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "wards",
    "Wards & Beds",
    "Visual bed availability, admissions, and safe discharges",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const statsEl = document.getElementById("wardStats");
  const container = document.getElementById("wardsContainer");
  const admitForm = document.getElementById("admitForm");
  const admitError = document.getElementById("admitError");
  const dischargeError = document.getElementById("dischargeError");
  const goBillingLink = document.getElementById("goBillingLink");
  const confirmDischargeBtn = document.getElementById("confirmDischargeBtn");

  let activeBedRef = null;

  function renderWards() {
    const wards = HMS.getAll("wards");
    const allBeds = wards.flatMap((w) => w.beds);
    const occupied = allBeds.filter((b) => b.status === "Occupied").length;
    const available = allBeds.length - occupied;
    const ratePct = allBeds.length ? Math.round((occupied / allBeds.length) * 100) : 0;

    statsEl.innerHTML = `
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Beds</div>
          <div class="stat-value">${allBeds.length}</div>
          <div class="stat-meta">Across ${wards.length} wards</div>
        </div>
        <div class="stat-icon teal">${HMS.ICONS.wards}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Available Beds</div>
          <div class="stat-value text-success">${available}</div>
          <div class="stat-meta">Ready for admission</div>
        </div>
        <div class="stat-icon green">${HMS.ICONS.check}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Occupied Beds</div>
          <div class="stat-value text-danger">${occupied}</div>
          <div class="stat-meta">${ratePct}% occupancy rate</div>
        </div>
        <div class="stat-icon red">${HMS.ICONS.patients}</div>
      </div>
    `;

    container.innerHTML = wards
      .map((w) => {
        const availCount = w.beds.filter((b) => b.status === "Available").length;
        return `
          <section class="ward-section">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 style="font-size:17px;font-weight:700;">${HMS.escapeHtml(w.name)}</h2>
                <p class="text-xs text-muted">${HMS.escapeHtml(w.type)} · ${HMS.formatCurrency(w.dailyRate)} / day</p>
              </div>
              <div class="flex gap-2">
                <span class="badge badge-success">${availCount} Available</span>
                <span class="badge badge-danger">${w.beds.length - availCount} Occupied</span>
              </div>
            </div>
            <div class="bed-grid">
              ${w.beds
                .map((b) => {
                  const isOcc = b.status === "Occupied";
                  const patName = isOcc && b.patientId ? HMS.getPatientName(b.patientId) : "Click to admit";
                  return `
                    <button type="button" class="bed-tile ${isOcc ? "occupied" : "available"}"
                      data-ward="${w.id}" data-bed="${b.id}">
                      <div class="flex justify-between items-center w-full">
                        <span class="bed-label">${HMS.escapeHtml(b.label)}</span>
                        <span class="bed-status">${HMS.escapeHtml(b.status)}</span>
                      </div>
                      <span class="bed-patient">${HMS.escapeHtml(patName)}</span>
                      ${
                        isOcc && b.admittedAt
                          ? `<span class="text-xs" style="opacity:0.8;">Since ${HMS.formatDate(b.admittedAt)}</span>`
                          : `<span class="text-xs" style="opacity:0.8;">${HMS.formatCurrency(w.dailyRate)}/day</span>`
                      }
                    </button>`;
                })
                .join("")}
            </div>
          </section>`;
      })
      .join("");
  }

  function openAdmitModal(ward, bed) {
    if (bed.status === "Occupied") {
      HMS.toast("This bed is already occupied and cannot be assigned again.", "error");
      return;
    }

    admitError.classList.add("hidden");
    document.getElementById("admitWardId").value = ward.id;
    document.getElementById("admitBedId").value = bed.id;
    document.getElementById("admitModalTitle").textContent = `Admit to ${bed.label}`;
    document.getElementById("admitBedInfo").textContent = `${ward.name} · Daily Rate: ${HMS.formatCurrency(ward.dailyRate)}`;

    // Exclude patients already occupying a bed
    const occupiedPatientIds = new Set(
      HMS.getAll("wards")
        .flatMap((w) => w.beds)
        .filter((b) => b.status === "Occupied" && b.patientId)
        .map((b) => b.patientId)
    );
    const eligible = HMS.getAll("patients").filter((p) => !occupiedPatientIds.has(p.id));
    const select = document.getElementById("admitPatient");
    if (!eligible.length) {
      select.innerHTML = `<option value="">No unadmitted patients available</option>`;
    } else {
      select.innerHTML =
        `<option value="">Select patient</option>` +
        eligible.map((p) => `<option value="${p.id}">${HMS.escapeHtml(p.name)}</option>`).join("");
    }
    HMS.openModal("admitModal");
  }

  function openDischargeModal(ward, bed) {
    activeBedRef = { wardId: ward.id, bedId: bed.id, patientId: bed.patientId };
    dischargeError.classList.add("hidden");
    goBillingLink.classList.add("hidden");

    const patientName = HMS.getPatientName(bed.patientId);
    const dueBills = HMS.getPatientDueBills(bed.patientId);
    const dueTotal = dueBills.reduce((s, b) => s + (Number(b.total) || 0), 0);

    document.getElementById("dischargeDetails").innerHTML = `
      <div class="bill-summary-row"><span>Ward</span><strong>${HMS.escapeHtml(ward.name)}</strong></div>
      <div class="bill-summary-row"><span>Bed</span><strong>${HMS.escapeHtml(bed.label)}</strong></div>
      <div class="bill-summary-row"><span>Patient</span><strong>${HMS.escapeHtml(patientName)}</strong></div>
      <div class="bill-summary-row"><span>Admitted On</span><strong>${HMS.formatDate(bed.admittedAt)}</strong></div>
      <div class="bill-summary-row"><span>Unpaid Bills</span><strong class="${dueBills.length ? "text-danger" : "text-success"}">${dueBills.length} (${HMS.formatCurrency(dueTotal)})</strong></div>
    `;

    if (dueBills.length > 0) {
      dischargeError.textContent = `Cannot discharge ${patientName}: ${dueBills.length} unpaid bill(s) totaling ${HMS.formatCurrency(dueTotal)} must be settled first.`;
      dischargeError.classList.remove("hidden");
      goBillingLink.classList.remove("hidden");
      confirmDischargeBtn.disabled = true;
    } else {
      confirmDischargeBtn.disabled = false;
    }

    HMS.openModal("dischargeModal");
  }

  container.addEventListener("click", (e) => {
    const tile = e.target.closest(".bed-tile");
    if (!tile) return;
    const wardId = tile.getAttribute("data-ward");
    const bedId = tile.getAttribute("data-bed");
    const ward = HMS.getAll("wards").find((w) => w.id === wardId);
    if (!ward) return;
    const bed = ward.beds.find((b) => b.id === bedId);
    if (!bed) return;

    if (bed.status === "Available") openAdmitModal(ward, bed);
    else openDischargeModal(ward, bed);
  });

  admitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    admitError.classList.add("hidden");
    const wardId = document.getElementById("admitWardId").value;
    const bedId = document.getElementById("admitBedId").value;
    const patientId = document.getElementById("admitPatient").value;

    if (!patientId) {
      admitError.textContent = "Please select a patient to admit.";
      admitError.classList.remove("hidden");
      return;
    }

    const wards = HMS.getAll("wards");
    const ward = wards.find((w) => w.id === wardId);
    const bed = ward ? ward.beds.find((b) => b.id === bedId) : null;
    if (!bed || bed.status === "Occupied") {
      admitError.textContent = "This bed is occupied and cannot be assigned again.";
      admitError.classList.remove("hidden");
      return;
    }

    bed.status = "Occupied";
    bed.patientId = patientId;
    bed.admittedAt = HMS.todayISO();
    HMS.setAll("wards", wards);
    HMS.toast(`${HMS.getPatientName(patientId)} admitted to ${bed.label}.`, "success");
    HMS.closeModal("admitModal");
    renderWards();
  });

  confirmDischargeBtn.addEventListener("click", () => {
    if (!activeBedRef) return;
    const dueBills = HMS.getPatientDueBills(activeBedRef.patientId);
    if (dueBills.length > 0) {
      HMS.toast("Discharge blocked: unpaid bills exist for this patient.", "error");
      return;
    }

    const wards = HMS.getAll("wards");
    const ward = wards.find((w) => w.id === activeBedRef.wardId);
    const bed = ward ? ward.beds.find((b) => b.id === activeBedRef.bedId) : null;
    if (!bed) return;

    const name = HMS.getPatientName(bed.patientId);
    bed.status = "Available";
    bed.patientId = null;
    bed.admittedAt = null;
    HMS.setAll("wards", wards);
    HMS.toast(`${name} discharged from ${bed.label}.`, "success");
    HMS.closeModal("dischargeModal");
    renderWards();
  });

  renderWards();
})();
