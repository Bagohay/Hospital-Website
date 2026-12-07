/* =============================================================
   ADMIN & DOCTOR DASHBOARD LOGIC (admin.html)
   Manages the live patient queue (Now Serving / Call Next),
   full CRUD for all appointments, and doctor availability.
   ============================================================= */

let currentStaff = null;
let adminEditingId = null;
let adminSearchQuery = "";

/* --- QUEUE MONITOR --- */

function renderQueueMonitor() {
  const hospital = HospitalSystem.getInstance();
  const serving = hospital.getNowServing();
  const next = hospital.getNextInQueue();
  const stats = hospital.getStats();

  // Now Serving card
  const servingBox = document.getElementById("now-serving-info");
  const completeBtn = document.getElementById("complete-current-btn");
  if (serving) {
    servingBox.innerHTML = `
      <span class="queue-big-num">${escapeHtml(serving.queueNumber)}</span>
      <strong>${escapeHtml(serving.patientName)}</strong>
      <span class="queue-sub">${escapeHtml(serving.department)} • ${escapeHtml(serving.doctorName)}</span>
    `;
    completeBtn.disabled = false;
  } else {
    servingBox.innerHTML = `
      <span class="queue-big-num">—</span>
      <strong>No patient in consultation</strong>
      <span class="queue-sub">Click "Call Next Patient" to serve</span>
    `;
    completeBtn.disabled = true;
  }

  // Next in Line card
  const nextBox = document.getElementById("next-patient-info");
  const callNextBtn = document.getElementById("call-next-btn");
  if (next) {
    const tag = next.priority === "Priority" ? '<span class="priority-tag">Priority</span>' : "";
    nextBox.innerHTML = `
      <span class="queue-big-num">${escapeHtml(next.queueNumber)} ${tag}</span>
      <strong>${escapeHtml(next.patientName)}</strong>
      <span class="queue-sub">${escapeHtml(next.department)} • ${escapeHtml(next.doctorName)}</span>
    `;
    callNextBtn.disabled = false;
  } else {
    nextBox.innerHTML = `
      <span class="queue-big-num">—</span>
      <strong>Queue is empty</strong>
      <span class="queue-sub">Waiting bookings will appear here</span>
    `;
    callNextBtn.disabled = true;
  }

  document.getElementById("q-waiting-count").textContent = stats.waiting;
  document.getElementById("q-serving-count").textContent = stats.serving;
  document.getElementById("q-completed-count").textContent = stats.completed;
}

/* --- WALK-IN CREATE / EDIT FORM --- */

function updateAdminFee() {
  const deptId = document.getElementById("admin-dept").value;
  const fee = deptId ? getDepartmentFee(deptId) : 0;
  document.getElementById("admin-fee-display").textContent = formatFee(fee);
}

function resetAdminForm() {
  adminEditingId = null;

  document.getElementById("admin-booking-form").reset();
  document.getElementById("admin-date").value = getTodayDateString();
  populateDoctorOptions(document.getElementById("admin-doctor"), "", "");
  updateAdminFee();

  document.getElementById("admin-form-title").textContent = "Add Walk-In Appointment";
  document.getElementById("admin-submit-btn").textContent = "Add to Queue";
  document.getElementById("admin-cancel-btn").classList.remove("show");
  document.getElementById("admin-form-error").classList.remove("show");
}

function startAdminEdit(id) {
  const hospital = HospitalSystem.getInstance();
  const booking = hospital.getAppointmentById(id);
  if (!booking) return;

  adminEditingId = booking.id;

  document.getElementById("admin-name").value = booking.patientName;
  document.getElementById("admin-dept").value = booking.departmentId;
  populateDoctorOptions(
    document.getElementById("admin-doctor"),
    booking.departmentId,
    booking.doctorName
  );
  document.getElementById("admin-date").value = booking.date;
  document.getElementById("admin-priority").value = booking.priority;
  updateAdminFee();

  document.getElementById("admin-form-title").textContent =
    `Editing ${booking.queueNumber} — ${booking.patientName}`;
  document.getElementById("admin-submit-btn").textContent = "Save Changes";
  document.getElementById("admin-cancel-btn").classList.add("show");

  document.getElementById("admin-booking-form").scrollIntoView({ behavior: "smooth" });
  document.getElementById("admin-name").focus({ preventScroll: true });
}

function handleAdminFormSubmit(event) {
  event.preventDefault();

  const values = {
    patientName: document.getElementById("admin-name").value.trim(),
    patientUsername: "walkin",
    departmentId: document.getElementById("admin-dept").value,
    doctorName: document.getElementById("admin-doctor").value,
    date: document.getElementById("admin-date").value,
    priority: document.getElementById("admin-priority").value
  };

  const errorBox = document.getElementById("admin-form-error");
  if (!values.patientName || !values.departmentId || !values.date) {
    errorBox.textContent = "Please fill in the patient name, department, and date.";
    errorBox.classList.add("show");
    return;
  }

  errorBox.classList.remove("show");
  const hospital = HospitalSystem.getInstance();

  if (adminEditingId) {
    hospital.updateBooking(adminEditingId, values);
  } else {
    hospital.createBooking(values);
  }

  resetAdminForm();
  refreshDashboard();
}

/* --- APPOINTMENTS CRUD TABLE --- */

function renderStatusFilters() {
  const container = document.getElementById("status-filter-row");
  const statuses = ["All", "Waiting", "In Consultation", "Completed"];

  container.innerHTML = "";
  statuses.forEach(function (status) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "status-filter-btn" + (status === selectedStatusFilter ? " active" : "");
    btn.textContent = status;
    btn.setAttribute("aria-pressed", String(status === selectedStatusFilter));

    btn.addEventListener("click", function () {
      selectedStatusFilter = status;
      renderStatusFilters();
      renderAppointmentsTable();
    });

    container.appendChild(btn);
  });
}

function renderAppointmentsTable() {
  const hospital = HospitalSystem.getInstance();
  const allItems = hospital.getAllAppointments();
  const tbody = document.getElementById("appointments-tbody");
  const countLabel = document.getElementById("records-count");

  const filtered = allItems.filter(function (item) {
    const matchesStatus = selectedStatusFilter === "All" || item.status === selectedStatusFilter;
    const keyword = adminSearchQuery.trim().toLowerCase();
    const matchesSearch = keyword === "" ||
      item.patientName.toLowerCase().includes(keyword) ||
      item.queueNumber.toLowerCase().includes(keyword) ||
      item.department.toLowerCase().includes(keyword) ||
      item.doctorName.toLowerCase().includes(keyword) ||
      item.id.toLowerCase().includes(keyword);

    return matchesStatus && matchesSearch;
  });

  countLabel.textContent = `Showing ${filtered.length} of ${allItems.length} record${allItems.length === 1 ? "" : "s"}`;
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-table">No appointments match this filter.</td>
      </tr>
    `;
    return;
  }

  filtered.forEach(function (item) {
    const row = document.createElement("tr");

    let statusBtn = "";
    if (item.status === "Waiting") {
      statusBtn = `<button type="button" class="table-btn btn-serve" data-action="serve" data-id="${item.id}">Serve</button>`;
    } else if (item.status === "In Consultation") {
      statusBtn = `<button type="button" class="table-btn btn-done" data-action="complete" data-id="${item.id}">Done</button>`;
    }

    row.innerHTML = `
      <td>
        <span class="queue-pill">${escapeHtml(item.queueNumber)}</span>
        ${item.priority === "Priority" ? '<span class="priority-tag">Priority</span>' : ""}
      </td>
      <td>
        <strong>${escapeHtml(item.patientName)}</strong>
        <div class="cell-sub">${escapeHtml(item.id)}</div>
      </td>
      <td>
        ${escapeHtml(item.department)}
        <div class="cell-sub">${escapeHtml(item.doctorName)}</div>
      </td>
      <td>
        ${formatDate(item.date)}
        <div class="cell-sub">${formatFee(item.fee)}</div>
      </td>
      <td>
        <span class="status-badge ${getStatusBadgeClass(item.status)}">${escapeHtml(item.status)}</span>
      </td>
      <td class="actions-cell">
        ${statusBtn}
        <button type="button" class="table-btn btn-edit" data-action="edit" data-id="${item.id}">Edit</button>
        <button type="button" class="table-btn btn-delete" data-action="delete" data-id="${item.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const hospital = HospitalSystem.getInstance();

  if (action === "serve") {
    hospital.updateStatus(id, "In Consultation");
    refreshDashboard();
  } else if (action === "complete") {
    hospital.updateStatus(id, "Completed");
    refreshDashboard();
  } else if (action === "edit") {
    startAdminEdit(id);
  } else if (action === "delete") {
    const record = hospital.getAppointmentById(id);
    if (!record) return;

    const confirmed = window.confirm(`Delete booking ${record.queueNumber} for ${record.patientName}?`);
    if (confirmed) {
      hospital.deleteBooking(id);
      if (adminEditingId === id) {
        resetAdminForm();
      }
      refreshDashboard();
    }
  }
}

/* --- DOCTOR AVAILABILITY TOGGLE PANEL --- */

function renderDoctorStatusGrid() {
  const doctors = HospitalSystem.getInstance().getDoctors();
  const grid = document.getElementById("doctor-status-grid");
  grid.innerHTML = "";

  doctors.forEach(function (doc) {
    const card = document.createElement("div");
    card.className = "staff-doc-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(doc.name)}</strong>
        <div class="cell-sub">${escapeHtml(doc.specialty)}</div>
      </div>
      <button type="button" class="table-btn ${doc.available ? "btn-done" : ""}" data-doc-id="${doc.id}">
        ${doc.available ? "Available" : "Busy"}
      </button>
    `;
    grid.appendChild(card);
  });
}

function handleDoctorToggle(event) {
  const button = event.target.closest("button[data-doc-id]");
  if (!button) return;

  HospitalSystem.getInstance().toggleDoctorAvailability(button.dataset.docId);
  renderDoctorStatusGrid();
  populateDoctorOptions(
    document.getElementById("admin-doctor"),
    document.getElementById("admin-dept").value,
    document.getElementById("admin-doctor").value
  );
}

function refreshDashboard() {
  renderQueueMonitor();
  renderAppointmentsTable();
}

/* --- INITIALIZE ADMIN / DOCTOR PORTAL --- */

function initAdminPortal() {
  currentStaff = AuthSystem.requireRole(["admin", "doctor"]);
  if (!currentStaff) return;

  const roleBadge = currentStaff.role === "doctor" ? "Doctor" : "Admin";
  document.getElementById("staff-greeting").textContent = `${currentStaff.fullName} (${roleBadge})`;

  populateDepartmentOptions(document.getElementById("admin-dept"));
  resetAdminForm();
  renderStatusFilters();
  refreshDashboard();
  renderDoctorStatusGrid();
  renderFooterYear();

  const hospital = HospitalSystem.getInstance();

  document.getElementById("admin-dept").addEventListener("change", function (event) {
    populateDoctorOptions(document.getElementById("admin-doctor"), event.target.value, "");
    updateAdminFee();
  });

  document.getElementById("admin-booking-form").addEventListener("submit", handleAdminFormSubmit);
  document.getElementById("admin-cancel-btn").addEventListener("click", resetAdminForm);

  document.getElementById("call-next-btn").addEventListener("click", function () {
    hospital.callNextPatient();
    refreshDashboard();
  });

  document.getElementById("complete-current-btn").addEventListener("click", function () {
    hospital.completeCurrentPatient();
    refreshDashboard();
  });

  document.getElementById("reset-demo-btn").addEventListener("click", function () {
    if (window.confirm("Reset all appointments back to the sample demo list?")) {
      hospital.resetDemoData();
      resetAdminForm();
      refreshDashboard();
    }
  });

  document.getElementById("queue-search").addEventListener("input", function (event) {
    adminSearchQuery = event.target.value;
    renderAppointmentsTable();
  });

  document.getElementById("appointments-tbody").addEventListener("click", handleTableAction);
  document.getElementById("doctor-status-grid").addEventListener("click", handleDoctorToggle);

  document.getElementById("logout-btn").addEventListener("click", function () {
    AuthSystem.logout();
    window.location.href = "index.html";
  });
}

document.addEventListener("DOMContentLoaded", initAdminPortal);
