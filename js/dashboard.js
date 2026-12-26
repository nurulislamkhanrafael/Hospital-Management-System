/* ==========================================================================
   Dashboard Controller — KPI Cards, Canvas Chart, Today's Schedule & Bills
   ========================================================================== */

(function () {
  "use strict";

  const session = HMS.initAppLayout(
    "dashboard",
    "Dashboard",
    "Hospital overview, metrics, and today's schedule",
    ["admin", "doctor", "receptionist"]
  );
  if (!session) return;

  const patients = HMS.getAll("patients");
  const doctors = HMS.getAll("doctors");
  const appointments = HMS.getAll("appointments");
  const wards = HMS.getAll("wards");
  const bills = HMS.getAll("bills");
  const today = HMS.todayISO();

  const todayAppts = appointments.filter((a) => a.date === today);
  const allBeds = wards.flatMap((w) => w.beds);
  const availableBeds = allBeds.filter((b) => b.status === "Available").length;
  const dueBills = bills.filter((b) => b.status === "Due");
  const dueAmount = dueBills.reduce((sum, b) => sum + (Number(b.total) || 0), 0);

  // Render Stat Cards
  const stats = [
    {
      label: "Total Patients",
      value: patients.length,
      meta: "Registered in system",
      color: "teal",
      icon: HMS.ICONS.patients,
    },
    {
      label: "Active Doctors",
      value: doctors.length,
      meta: `${new Set(doctors.map((d) => d.department)).size} departments`,
      color: "blue",
      icon: HMS.ICONS.doctors,
    },
    {
      label: "Today's Appointments",
      value: todayAppts.length,
      meta: `${todayAppts.filter((a) => a.status === "Pending").length} pending today`,
      color: "amber",
      icon: HMS.ICONS.appointments,
    },
    {
      label: "Available Beds",
      value: `${availableBeds} / ${allBeds.length}`,
      meta: `${allBeds.length - availableBeds} currently occupied`,
      color: "green",
      icon: HMS.ICONS.wards,
    },
    {
      label: "Unpaid Bills",
      value: dueBills.length,
      meta: `${HMS.formatCurrency(dueAmount)} total due`,
      color: "red",
      icon: HMS.ICONS.billing,
    },
  ];

  document.getElementById("statsGrid").innerHTML = stats
    .map(
      (s) => `
      <div class="stat-card">
        <div>
          <div class="stat-label">${HMS.escapeHtml(s.label)}</div>
          <div class="stat-value">${HMS.escapeHtml(s.value)}</div>
          <div class="stat-meta">${HMS.escapeHtml(s.meta)}</div>
        </div>
        <div class="stat-icon ${s.color}">${s.icon}</div>
      </div>`
    )
    .join("");

  // Operations Summary (CSS Progress Bars)
  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const completedCount = appointments.filter((a) => a.status === "Completed").length;
  const cancelledCount = appointments.filter((a) => a.status === "Cancelled").length;
  const totalAppts = Math.max(1, appointments.length);
  const occupiedCount = allBeds.length - availableBeds;
  const occupancyPct = allBeds.length ? Math.round((occupiedCount / allBeds.length) * 100) : 0;

  document.getElementById("operationsSummary").innerHTML = `
    <div class="breakdown-list">
      <div>
        <div class="breakdown-item-header">
          <span class="font-semibold">Pending Appointments</span>
          <span class="text-muted">${pendingCount} (${Math.round((pendingCount / totalAppts) * 100)}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill amber" style="width:${(pendingCount / totalAppts) * 100}%"></div></div>
      </div>
      <div>
        <div class="breakdown-item-header">
          <span class="font-semibold">Completed Appointments</span>
          <span class="text-muted">${completedCount} (${Math.round((completedCount / totalAppts) * 100)}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill green" style="width:${(completedCount / totalAppts) * 100}%"></div></div>
      </div>
      <div>
        <div class="breakdown-item-header">
          <span class="font-semibold">Cancelled Appointments</span>
          <span class="text-muted">${cancelledCount} (${Math.round((cancelledCount / totalAppts) * 100)}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill red" style="width:${(cancelledCount / totalAppts) * 100}%"></div></div>
      </div>
      <div style="border-top:1px solid var(--border);padding-top:14px;">
        <div class="breakdown-item-header">
          <span class="font-semibold">Bed Occupancy Rate</span>
          <span class="text-muted">${occupiedCount}/${allBeds.length} (${occupancyPct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill teal" style="width:${occupancyPct}%"></div></div>
      </div>
      <div class="alert alert-info" style="margin-top:4px;">
        <span>Signed in as <strong>${HMS.escapeHtml(session.name)}</strong> (${HMS.escapeHtml(session.role)}). Use the sidebar to manage modules.</span>
      </div>
    </div>
  `;

  // Today's Appointments Table
  const statusBadge = {
    Pending: "badge-warning",
    Completed: "badge-success",
    Cancelled: "badge-danger",
  };

  const todayWrap = document.getElementById("todayAppointmentsWrap");
  if (!todayAppts.length) {
    todayWrap.innerHTML = `<div class="empty-state"><p>No appointments scheduled for today.</p></div>`;
  } else {
    const sorted = [...todayAppts].sort((a, b) => a.time.localeCompare(b.time));
    todayWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${sorted
            .map(
              (a) => `
              <tr>
                <td class="font-semibold">${HMS.formatTime(a.time)}</td>
                <td>${HMS.escapeHtml(HMS.getPatientName(a.patientId))}</td>
                <td class="text-secondary">${HMS.escapeHtml(HMS.getDoctorName(a.doctorId))}</td>
                <td><span class="badge ${statusBadge[a.status] || "badge-info"}">${HMS.escapeHtml(a.status)}</span></td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  // Unpaid Bills Table
  const billsWrap = document.getElementById("unpaidBillsWrap");
  if (!dueBills.length) {
    billsWrap.innerHTML = `<div class="empty-state"><p>All bills are paid. Great job!</p></div>`;
  } else {
    billsWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Patient</th>
            <th>Date</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          ${dueBills
            .slice(0, 6)
            .map(
              (b) => `
              <tr>
                <td class="font-semibold">${HMS.escapeHtml(b.id.toUpperCase())}</td>
                <td>${HMS.escapeHtml(HMS.getPatientName(b.patientId))}</td>
                <td class="text-muted">${HMS.formatDate(b.date)}</td>
                <td><span class="badge badge-danger">${HMS.formatCurrency(b.total)}</span></td>
              </tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  }

  // Pure Canvas 7-Day Appointments Bar Chart
  function drawAppointmentsChart() {
    const canvas = document.getElementById("appointmentsChart");
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(280, rect.width);
    const height = Math.max(220, rect.height);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const isDark = HMS.getTheme() === "dark";
    const textColor = isDark ? "#94a3b8" : "#64748b";
    const strongColor = isDark ? "#f1f5f9" : "#0f172a";
    const gridColor = isDark ? "#1f2937" : "#e2e8f0";

    const labels = [];
    const values = [];
    for (let offset = -3; offset <= 3; offset++) {
      const iso = HMS.offsetDateISO(offset);
      const count = appointments.filter((a) => a.date === iso && a.status !== "Cancelled").length;
      const dayLabel = offset === 0 ? "Today" : HMS.getWeekdayShort(iso);
      labels.push({ top: dayLabel, sub: iso.slice(5) });
      values.push(count);
    }

    const padLeft = 36;
    const padRight = 18;
    const padTop = 24;
    const padBottom = 46;
    const chartW = width - padLeft - padRight;
    const chartH = height - padTop - padBottom;
    const maxVal = Math.max(3, ...values);

    ctx.clearRect(0, 0, width, height);

    // Horizontal grid lines
    ctx.font = "11px Segoe UI, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const steps = Math.min(maxVal, 5);
    for (let i = 0; i <= steps; i++) {
      const val = Math.round((maxVal / steps) * i);
      const y = padTop + chartH - (val / maxVal) * chartH;
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.fillText(String(val), padLeft - 8, y);
    }

    // Bars
    const slotW = chartW / values.length;
    const barW = Math.min(44, slotW * 0.56);

    values.forEach((val, idx) => {
      const x = padLeft + idx * slotW + (slotW - barW) / 2;
      const barH = (val / maxVal) * chartH;
      const y = padTop + chartH - barH;
      const isToday = idx === 3;

      const grad = ctx.createLinearGradient(0, y, 0, padTop + chartH);
      if (isToday) {
        grad.addColorStop(0, "#0d9488");
        grad.addColorStop(1, "#0284c7");
      } else {
        grad.addColorStop(0, isDark ? "#38bdf8" : "#0ea5e9");
        grad.addColorStop(1, isDark ? "rgba(56,189,248,0.35)" : "rgba(14,165,233,0.45)");
      }

      if (val > 0) {
        const r = Math.min(6, barW / 2, barH);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x, padTop + chartH);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.lineTo(x + barW - r, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
        ctx.lineTo(x + barW, padTop + chartH);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = gridColor;
        ctx.fillRect(x, padTop + chartH - 3, barW, 3);
      }

      // Value label
      ctx.fillStyle = strongColor;
      ctx.font = "bold 11.5px Segoe UI, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(val), x + barW / 2, Math.max(padTop + 12, y - 5));

      // X-axis label
      ctx.fillStyle = isToday ? strongColor : textColor;
      ctx.font = (isToday ? "bold " : "") + "11.5px Segoe UI, system-ui, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(labels[idx].top, x + barW / 2, padTop + chartH + 8);
      ctx.fillStyle = textColor;
      ctx.font = "10.5px Segoe UI, system-ui, sans-serif";
      ctx.fillText(labels[idx].sub, x + barW / 2, padTop + chartH + 24);
    });
  }

  drawAppointmentsChart();
  window.addEventListener("resize", drawAppointmentsChart);

  const themeBtn = document.getElementById("themeToggleBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      setTimeout(drawAppointmentsChart, 30);
    });
  }
})();
