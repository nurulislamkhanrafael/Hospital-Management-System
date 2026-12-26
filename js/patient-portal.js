/* ==========================================================================
   Patient Portal Controller — Strictly Scoped to Logged-in Patient
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "patient-portal",
    "My Health Portal",
    "Your personal appointments, prescriptions, and bills",
    ["patient"]
  );
  if (!session) return;

  const patientId = session.patientId;
  const patient = HMS.getById("patients", patientId);
  const myAppts = HMS.getAll("appointments")
    .filter((a) => a.patientId === patientId)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const myRxs = HMS.getAll("prescriptions")
    .filter((r) => r.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const myBills = HMS.getAll("bills")
    .filter((b) => b.patientId === patientId)
    .sort((a, b) => b.date.localeCompare(a.date));

  const upcomingCount = myAppts.filter((a) => a.status === "Pending").length;
  const dueTotal = myBills.filter((b) => b.status === "Due").reduce((s, b) => s + (Number(b.total) || 0), 0);

  document.getElementById("portalStats").innerHTML = `
    <div class="stat-card">
      <div>
        <div class="stat-label">Upcoming Appointments</div>
        <div class="stat-value">${upcomingCount}</div>
        <div class="stat-meta">${myAppts.length} total visits</div>
      </div>
      <div class="stat-icon teal">${HMS.ICONS.appointments}</div>
    </div>
    <div class="stat-card">
      <div>
        <div class="stat-label">My Prescriptions</div>
        <div class="stat-value">${myRxs.length}</div>
        <div class="stat-meta">Printable medical records</div>
      </div>
      <div class="stat-icon blue">${HMS.ICONS.prescriptions}</div>
    </div>
    <div class="stat-card">
      <div>
        <div class="stat-label">Balance Due</div>
        <div class="stat-value ${dueTotal > 0 ? "text-danger" : "text-success"}">${HMS.formatCurrency(dueTotal)}</div>
        <div class="stat-meta">${myBills.filter((b) => b.status === "Due").length} unpaid invoice(s)</div>
      </div>
      <div class="stat-icon ${dueTotal > 0 ? "red" : "green"}">${HMS.ICONS.billing}</div>
    </div>
  `;

  const tabContent = document.getElementById("portalTabContent");
  let activePrintHtml = "";

  const badgeMap = {
    Pending: "badge-warning",
    Completed: "badge-success",
    Cancelled: "badge-danger",
    Paid: "badge-success",
    Due: "badge-danger",
  };

  function renderTab(tab) {
    if (tab === "appointments") {
      if (!myAppts.length) {
        tabContent.innerHTML = `<div class="empty-state"><p>You have no appointments yet.</p></div>`;
        return;
      }
      tabContent.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date &amp; Time</th><th>Doctor</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              ${myAppts
                .map(
                  (a) => `
                  <tr>
                    <td>
                      <div class="font-semibold">${HMS.formatDate(a.date)}</div>
                      <div class="text-xs text-muted">${HMS.formatTime(a.time)}</div>
                    </td>
                    <td class="font-semibold">${HMS.escapeHtml(HMS.getDoctorName(a.doctorId))}</td>
                    <td>${HMS.escapeHtml(a.reason || "—")}</td>
                    <td><span class="badge ${badgeMap[a.status] || "badge-info"}">${HMS.escapeHtml(a.status)}</span></td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else if (tab === "prescriptions") {
      if (!myRxs.length) {
        tabContent.innerHTML = `<div class="empty-state"><p>No prescriptions issued for your account.</p></div>`;
        return;
      }
      tabContent.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Doctor</th><th>Diagnosis</th><th>Medicines</th><th class="text-right">Action</th></tr></thead>
            <tbody>
              ${myRxs
                .map(
                  (r) => `
                  <tr>
                    <td class="text-muted">${HMS.formatDate(r.date)}</td>
                    <td class="font-semibold">${HMS.escapeHtml(HMS.getDoctorName(r.doctorId))}</td>
                    <td>${HMS.escapeHtml(r.diagnosis)}</td>
                    <td><span class="badge badge-teal badge-no-dot">${r.medicines.length} item(s)</span></td>
                    <td class="text-right">
                      <button type="button" class="btn btn-outline btn-sm" data-rx="${r.id}">${HMS.ICONS.print} View / Print</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    } else if (tab === "bills") {
      if (!myBills.length) {
        tabContent.innerHTML = `<div class="empty-state"><p>No billing statements found for your account.</p></div>`;
        return;
      }
      tabContent.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Invoice</th><th>Date</th><th>Consultation</th><th>Bed</th><th>Medicine</th><th>Total</th><th>Status</th><th class="text-right">Action</th></tr></thead>
            <tbody>
              ${myBills
                .map(
                  (b) => `
                  <tr>
                    <td class="font-semibold">${HMS.escapeHtml(b.id.toUpperCase())}</td>
                    <td class="text-muted">${HMS.formatDate(b.date)}</td>
                    <td>${HMS.formatCurrency(b.consultationFee)}</td>
                    <td>${HMS.formatCurrency(b.bedCharge)}</td>
                    <td>${HMS.formatCurrency(b.medicineCharge)}</td>
                    <td class="font-bold">${HMS.formatCurrency(b.total)}</td>
                    <td><span class="badge ${badgeMap[b.status] || "badge-info"}">${HMS.escapeHtml(b.status)}</span></td>
                    <td class="text-right">
                      <button type="button" class="btn btn-outline btn-sm" data-bill="${b.id}">${HMS.ICONS.print} Invoice</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>`;
    }
  }

  document.getElementById("portalTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    document.querySelectorAll("#portalTabs .tab-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderTab(btn.getAttribute("data-tab"));
  });

  tabContent.addEventListener("click", (e) => {
    const rxBtn = e.target.closest("[data-rx]");
    if (rxBtn) {
      const rx = myRxs.find((r) => r.id === rxBtn.getAttribute("data-rx"));
      if (!rx) return;
      const doctor = HMS.getById("doctors", rx.doctorId);
      activePrintHtml = `
        <div class="print-doc">
          <div class="print-doc-header">
            <div><div class="print-brand">MediCare HMS</div><div style="font-size:12px;color:#475569;">Patient Copy</div></div>
            <div style="text-align:right;">
              <div style="font-weight:800;">PRESCRIPTION</div>
              <div style="font-size:12px;color:#475569;">${HMS.formatDate(rx.date)}</div>
            </div>
          </div>
          <div class="print-meta-grid">
            <div><strong>Patient:</strong> ${HMS.escapeHtml(patient ? patient.name : session.name)}</div>
            <div><strong>Doctor:</strong> ${HMS.escapeHtml(doctor ? doctor.name : "—")}<br/><strong>Diagnosis:</strong> ${HMS.escapeHtml(rx.diagnosis)}</div>
          </div>
          <table class="print-table">
            <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th></tr></thead>
            <tbody>
              ${rx.medicines.map((m) => `<tr><td><strong>${HMS.escapeHtml(m.name)}</strong></td><td>${HMS.escapeHtml(m.dosage)}</td><td>${HMS.escapeHtml(m.frequency)}</td><td>${HMS.escapeHtml(m.duration)}</td></tr>`).join("")}
            </tbody>
          </table>
          <p style="font-size:13px;"><strong>Advice:</strong> ${HMS.escapeHtml(rx.advice || "—")}</p>
        </div>`;
      document.getElementById("portalPrintTitle").textContent = "Prescription";
      document.getElementById("portalPrintBody").innerHTML = activePrintHtml;
      HMS.openModal("portalPrintModal");
      return;
    }

    const billBtn = e.target.closest("[data-bill]");
    if (billBtn) {
      const b = myBills.find((item) => item.id === billBtn.getAttribute("data-bill"));
      if (!b) return;
      activePrintHtml = `
        <div class="print-doc">
          <div class="print-doc-header">
            <div><div class="print-brand">MediCare HMS</div><div style="font-size:12px;color:#475569;">Billing Statement</div></div>
            <div style="text-align:right;">
              <div style="font-weight:800;">INVOICE #${HMS.escapeHtml(b.id.toUpperCase())}</div>
              <div style="font-size:12px;color:#475569;">${HMS.formatDate(b.date)} · ${HMS.escapeHtml(b.status.toUpperCase())}</div>
            </div>
          </div>
          <table class="print-table">
            <thead><tr><th>Description</th><th style="text-align:right;">Amount</th></tr></thead>
            <tbody>
              <tr><td>Consultation Fee</td><td style="text-align:right;">${HMS.formatCurrency(b.consultationFee)}</td></tr>
              <tr><td>Bed Charges (${b.bedDays} × ${HMS.formatCurrency(b.bedRate)})</td><td style="text-align:right;">${HMS.formatCurrency(b.bedCharge)}</td></tr>
              <tr><td>Medicine Charges</td><td style="text-align:right;">${HMS.formatCurrency(b.medicineCharge)}</td></tr>
              <tr><td style="text-align:right;font-weight:800;">Total</td><td style="text-align:right;font-weight:800;">${HMS.formatCurrency(b.total)}</td></tr>
            </tbody>
          </table>
          <p style="font-size:12px;color:#475569;">Notes: ${HMS.escapeHtml(b.notes || "Hospital services")}</p>
        </div>`;
      document.getElementById("portalPrintTitle").textContent = "Invoice";
      document.getElementById("portalPrintBody").innerHTML = activePrintHtml;
      HMS.openModal("portalPrintModal");
    }
  });

  document.getElementById("portalPrintBtn").addEventListener("click", () => {
    if (activePrintHtml) HMS.printHtml(activePrintHtml);
  });

  renderTab("appointments");
})();
