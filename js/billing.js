/* ==========================================================================
   Billing Module — Auto-calculated Charges, Paid/Due & Printable Invoices
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "billing",
    "Billing & Invoices",
    "Manage consultation, bed, and medicine charges",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const canManage = session.role === "admin" || session.role === "receptionist";
  const addBtn = document.getElementById("addBillBtn");
  if (!canManage) addBtn.classList.add("hidden");

  const statsEl = document.getElementById("billingStats");
  const searchInput = document.getElementById("billSearch");
  const statusFilter = document.getElementById("billStatusFilter");
  const tableWrap = document.getElementById("billsTableWrap");
  const form = document.getElementById("billForm");
  const formError = document.getElementById("billFormError");
  const bConsult = document.getElementById("bConsult");
  const bMedicine = document.getElementById("bMedicine");
  const bBedDays = document.getElementById("bBedDays");
  const bBedRate = document.getElementById("bBedRate");
  let activeInvoiceHtml = "";

  function updateLiveTotal() {
    const calc = HMS.calculateBillTotal(bConsult.value, bBedDays.value, bBedRate.value, bMedicine.value);
    document.getElementById("calcConsult").textContent = HMS.formatCurrency(calc.consultationFee);
    document.getElementById("calcDays").textContent = String(calc.bedDays);
    document.getElementById("calcRate").textContent = HMS.formatCurrency(calc.bedRate);
    document.getElementById("calcBed").textContent = HMS.formatCurrency(calc.bedCharge);
    document.getElementById("calcMed").textContent = HMS.formatCurrency(calc.medicineCharge);
    document.getElementById("calcTotal").textContent = HMS.formatCurrency(calc.total);
    return calc;
  }

  function buildPrintableInvoice(bill) {
    const patient = HMS.getById("patients", bill.patientId);
    const statusColor = bill.status === "Paid" ? "#059669" : "#dc2626";
    return `
      <div class="print-doc">
        <div class="print-doc-header">
          <div>
            <div class="print-brand">MediCare HMS</div>
            <div style="font-size:12px;color:#475569;">100 Wellness Way · Care City · billing@medicare.local</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:800;font-size:18px;color:#0f172a;">INVOICE</div>
            <div style="font-size:12px;color:#475569;">#${HMS.escapeHtml(bill.id.toUpperCase())}</div>
            <div style="font-size:12px;color:#475569;">Date: ${HMS.formatDate(bill.date)}</div>
            <div style="margin-top:4px;font-weight:800;color:${statusColor};">${HMS.escapeHtml(bill.status.toUpperCase())}</div>
          </div>
        </div>

        <div class="print-meta-grid">
          <div>
            <strong>Bill To:</strong> ${HMS.escapeHtml(patient ? patient.name : "Unknown Patient")}<br/>
            <strong>Phone:</strong> ${HMS.escapeHtml(patient ? patient.phone : "—")}<br/>
            <strong>Address:</strong> ${HMS.escapeHtml(patient ? patient.address || "—" : "—")}
          </div>
          <div>
            <strong>Payment Status:</strong> ${HMS.escapeHtml(bill.status)}<br/>
            <strong>Paid Date:</strong> ${bill.paidAt ? HMS.formatDate(bill.paidAt) : "—"}<br/>
            <strong>Notes:</strong> ${HMS.escapeHtml(bill.notes || "Hospital services")}
          </div>
        </div>

        <table class="print-table">
          <thead>
            <tr>
              <th>Description</th>
              <th style="width:120px;text-align:right;">Qty / Rate</th>
              <th style="width:140px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Consultation Fee</td>
              <td style="text-align:right;">1</td>
              <td style="text-align:right;">${HMS.formatCurrency(bill.consultationFee)}</td>
            </tr>
            <tr>
              <td>Inpatient Bed Charges</td>
              <td style="text-align:right;">${bill.bedDays} × ${HMS.formatCurrency(bill.bedRate)}</td>
              <td style="text-align:right;">${HMS.formatCurrency(bill.bedCharge)}</td>
            </tr>
            <tr>
              <td>Medicine Charges</td>
              <td style="text-align:right;">1</td>
              <td style="text-align:right;">${HMS.formatCurrency(bill.medicineCharge)}</td>
            </tr>
            <tr>
              <td colspan="2" style="text-align:right;font-weight:800;background:#f8fafc;">Total Amount</td>
              <td style="text-align:right;font-weight:800;font-size:15px;color:#0f766e;background:#f8fafc;">${HMS.formatCurrency(bill.total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="print-footer">
          <div>Thank you for choosing MediCare HMS.</div>
          <div>Authorized Billing Desk</div>
        </div>
      </div>
    `;
  }

  function renderBilling() {
    const allBills = HMS.getAll("bills");
    const paidSum = allBills.filter((b) => b.status === "Paid").reduce((s, b) => s + (Number(b.total) || 0), 0);
    const dueBills = allBills.filter((b) => b.status === "Due");
    const dueSum = dueBills.reduce((s, b) => s + (Number(b.total) || 0), 0);

    statsEl.innerHTML = `
      <div class="stat-card">
        <div>
          <div class="stat-label">Total Billed</div>
          <div class="stat-value">${HMS.formatCurrency(paidSum + dueSum)}</div>
          <div class="stat-meta">${allBills.length} invoices</div>
        </div>
        <div class="stat-icon blue">${HMS.ICONS.billing}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Collected (Paid)</div>
          <div class="stat-value text-success">${HMS.formatCurrency(paidSum)}</div>
          <div class="stat-meta">${allBills.length - dueBills.length} paid invoices</div>
        </div>
        <div class="stat-icon green">${HMS.ICONS.check}</div>
      </div>
      <div class="stat-card">
        <div>
          <div class="stat-label">Outstanding (Due)</div>
          <div class="stat-value text-danger">${HMS.formatCurrency(dueSum)}</div>
          <div class="stat-meta">${dueBills.length} unpaid invoices</div>
        </div>
        <div class="stat-icon red">${HMS.ICONS.billing}</div>
      </div>
    `;

    const q = searchInput.value.trim().toLowerCase();
    const st = statusFilter.value;
    const filtered = allBills
      .filter((b) => {
        if (st && b.status !== st) return false;
        if (!q) return true;
        return (
          b.id.toLowerCase().includes(q) ||
          HMS.getPatientName(b.patientId).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    if (!filtered.length) {
      tableWrap.innerHTML = `<div class="empty-state"><p>No invoices found.</p></div>`;
      return;
    }

    tableWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Patient</th>
            <th>Date</th>
            <th>Consultation</th>
            <th>Bed</th>
            <th>Medicine</th>
            <th>Total</th>
            <th>Status</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map(
              (b) => `
              <tr>
                <td class="font-semibold">${HMS.escapeHtml(b.id.toUpperCase())}</td>
                <td class="font-semibold">${HMS.escapeHtml(HMS.getPatientName(b.patientId))}</td>
                <td class="text-muted">${HMS.formatDate(b.date)}</td>
                <td>${HMS.formatCurrency(b.consultationFee)}</td>
                <td>${HMS.formatCurrency(b.bedCharge)}</td>
                <td>${HMS.formatCurrency(b.medicineCharge)}</td>
                <td class="font-bold">${HMS.formatCurrency(b.total)}</td>
                <td>
                  <span class="badge ${b.status === "Paid" ? "badge-success" : "badge-danger"}">${HMS.escapeHtml(b.status)}</span>
                </td>
                <td>
                  <div class="flex justify-end gap-2">
                    ${
                      canManage && b.status === "Due"
                        ? `<button type="button" class="btn btn-success btn-sm" data-mark-paid="${b.id}">Mark Paid</button>`
                        : ""
                    }
                    <button type="button" class="btn btn-outline btn-sm" data-print="${b.id}">${HMS.ICONS.print} Invoice</button>
                  </div>
                </td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  function openBillModal() {
    formError.classList.add("hidden");
    form.reset();
    document.getElementById("bBedRate").value = "120";
    document.getElementById("bPatient").innerHTML =
      `<option value="">Select patient</option>` +
      HMS.getAll("patients")
        .map((p) => `<option value="${p.id}">${HMS.escapeHtml(p.name)}</option>`)
        .join("");
    updateLiveTotal();
    HMS.openModal("billModal");
  }

  addBtn.addEventListener("click", openBillModal);
  searchInput.addEventListener("input", renderBilling);
  statusFilter.addEventListener("change", renderBilling);
  [bConsult, bMedicine, bBedDays, bBedRate].forEach((el) => el.addEventListener("input", updateLiveTotal));

  tableWrap.addEventListener("click", (e) => {
    const paidBtn = e.target.closest("[data-mark-paid]");
    if (paidBtn) {
      const id = paidBtn.getAttribute("data-mark-paid");
      const list = HMS.getAll("bills");
      const item = list.find((b) => b.id === id);
      if (item) {
        item.status = "Paid";
        item.paidAt = HMS.todayISO();
        HMS.setAll("bills", list);
        HMS.toast(`Invoice ${id.toUpperCase()} marked as Paid.`, "success");
        renderBilling();
      }
      return;
    }

    const printBtn = e.target.closest("[data-print]");
    if (printBtn) {
      const bill = HMS.getById("bills", printBtn.getAttribute("data-print"));
      if (!bill) return;
      activeInvoiceHtml = buildPrintableInvoice(bill);
      document.getElementById("invoicePreviewBody").innerHTML = activeInvoiceHtml;
      HMS.openModal("invoicePreviewModal");
    }
  });

  document.getElementById("printInvoiceBtn").addEventListener("click", () => {
    if (activeInvoiceHtml) HMS.printHtml(activeInvoiceHtml);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    formError.classList.add("hidden");

    const patientId = document.getElementById("bPatient").value;
    const status = document.getElementById("bStatus").value;
    const notes = document.getElementById("bNotes").value.trim();
    const calc = updateLiveTotal();

    if (!patientId) {
      formError.textContent = "Please select a patient.";
      formError.classList.remove("hidden");
      return;
    }
    if (calc.total <= 0) {
      formError.textContent = "Total bill amount must be greater than $0.00.";
      formError.classList.remove("hidden");
      return;
    }

    const list = HMS.getAll("bills");
    list.unshift({
      id: `bill-${Math.floor(1000 + Math.random() * 9000)}`,
      patientId,
      date: HMS.todayISO(),
      ...calc,
      status,
      notes: notes || "Hospital services",
      paidAt: status === "Paid" ? HMS.todayISO() : null,
    });
    HMS.setAll("bills", list);
    HMS.toast(`Invoice created for ${HMS.getPatientName(patientId)} (${HMS.formatCurrency(calc.total)}).`, "success");
    HMS.closeModal("billModal");
    renderBilling();
  });

  renderBilling();
})();
