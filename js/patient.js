/* =============================================================
   PATIENT PORTAL LOGIC (patient.html)
   Allows logged-in patients to view live queue status, book an
   appointment (Create), view their queue ticket, and edit or
   cancel (Update / Delete) their own waiting appointments.
   ============================================================= */

let currentPatient = null;
let editingId = null;

function updatePatientFee() {
  const deptId = document.getElementById("patient-dept").value;
  const fee = deptId ? getDepartmentFee(deptId) : 0;
  document.getElementById("fee-display").textContent = formatFee(fee);
}

function toggleFieldError(fieldId, hasError) {
  const field = document.getElementById(fieldId);
  field.classList.toggle("invalid", hasError);
  const input = field.querySelector("input, select");
  if (input) {
    input.setAttribute("aria-invalid", String(hasError));
  }
}

function validatePatientForm(values) {
  const nameEmpty = values.patientName.trim().length === 0;
  const deptEmpty = values.departmentId === "";
  const dateEmpty = values.date === "";

  toggleFieldError("field-name", nameEmpty);
  toggleFieldError("field-dept", deptEmpty);
  toggleFieldError("field-date", dateEmpty);

  return !nameEmpty && !deptEmpty && !dateEmpty;
}

function showTicketSummary(booking, wasEdited) {
  document.getElementById("confirm-empty").style.display = "none";
  document.getElementById("confirm-body").classList.add("show");

  document.getElementById("ticket-badge").textContent = booking.queueNumber;
  document.getElementById("ticket-note").textContent = wasEdited
    ? "Appointment updated"
    : "Queue ticket issued";
  document.getElementById("c-name").textContent = booking.patientName;
  document.getElementById("c-dept").textContent = booking.department;
  document.getElementById("c-doctor").textContent = booking.doctorName;
  document.getElementById("c-date").textContent = formatDate(booking.date);
  document.getElementById("c-priority").textContent = booking.priority;
  document.getElementById("c-fee").textContent = formatFee(booking.fee);
  document.getElementById("c-id").textContent = `Reference: ${booking.id} • Status: ${booking.status}`;
}

function renderLiveBanner() {
  const hospital = HospitalSystem.getInstance();
  const serving = hospital.getNowServing();
  const stats = hospital.getStats();
  const myBookings = hospital.getAppointmentsByUser(currentPatient.username);
  const myActive = myBookings.filter(function (b) {
    return b.status === "Waiting" || b.status === "In Consultation";
  }).length;

  document.getElementById("portal-now-serving").textContent = serving
    ? `${serving.queueNumber} — ${serving.department}`
    : "No consultation in progress";
  document.getElementById("portal-waiting-total").textContent = stats.waiting;
  document.getElementById("portal-my-active").textContent = myActive;
}

function renderMyAppointments() {
  const hospital = HospitalSystem.getInstance();
  const myList = hospital.getAppointmentsByUser(currentPatient.username);
  const tbody = document.getElementById("my-appointments-tbody");
  const countEl = document.getElementById("my-records-count");

  countEl.textContent = `${myList.length} appointment${myList.length === 1 ? "" : "s"}`;
  tbody.innerHTML = "";

  if (myList.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-table">You have no bookings yet. Use the form above to book your first visit.</td>
      </tr>
    `;
    return;
  }

  myList.forEach(function (item) {
    const row = document.createElement("tr");
    const canModify = item.status === "Waiting";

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
        ${canModify
          ? `<button type="button" class="table-btn btn-edit" data-action="edit" data-id="${item.id}">Edit</button>
             <button type="button" class="table-btn btn-delete" data-action="cancel" data-id="${item.id}">Cancel</button>`
          : `<span class="cell-sub">Locked (${escapeHtml(item.status)})</span>`}
      </td>
    `;
    tbody.appendChild(row);
  });
}

function resetPatientForm() {
  editingId = null;

  document.getElementById("appointment-form").reset();
  document.getElementById("patient-name").value = currentPatient.fullName;
  document.getElementById("patient-date").value = getTodayDateString();
  populateDoctorOptions(document.getElementById("patient-doctor"), "", "");
  updatePatientFee();

  toggleFieldError("field-name", false);
  toggleFieldError("field-dept", false);
  toggleFieldError("field-date", false);

  document.getElementById("edit-banner").classList.remove("show");
  document.getElementById("submit-btn").textContent = "Confirm Booking";
  document.getElementById("cancel-edit-btn").classList.remove("show");
}

function startPatientEdit(id) {
  const hospital = HospitalSystem.getInstance();
  const booking = hospital.getAppointmentById(id);
  if (!booking || booking.patientUsername !== currentPatient.username) return;

  editingId = booking.id;

  document.getElementById("patient-name").value = booking.patientName;
  document.getElementById("patient-dept").value = booking.departmentId;
  populateDoctorOptions(
    document.getElementById("patient-doctor"),
    booking.departmentId,
    booking.doctorName
  );
  document.getElementById("patient-date").value = booking.date;
  document.getElementById("patient-priority").value = booking.priority;
  updatePatientFee();

  document.getElementById("edit-banner").classList.add("show");
  document.getElementById("edit-banner-text").textContent = `Editing ${booking.queueNumber}`;
  document.getElementById("submit-btn").textContent = "Save Changes";
  document.getElementById("cancel-edit-btn").classList.add("show");

  document.getElementById("appointment-form").scrollIntoView({ behavior: "smooth" });
}

function handlePatientSubmit(event) {
  event.preventDefault();

  const values = {
    patientName: document.getElementById("patient-name").value,
    patientUsername: currentPatient.username,
    departmentId: document.getElementById("patient-dept").value,
    doctorName: document.getElementById("patient-doctor").value,
    date: document.getElementById("patient-date").value,
    priority: document.getElementById("patient-priority").value
  };

  if (!validatePatientForm(values)) return;

  const hospital = HospitalSystem.getInstance();
  const wasEdited = editingId !== null;
  const saved = wasEdited
    ? hospital.updateBooking(editingId, values)
    : hospital.createBooking(values);

  if (saved) {
    showTicketSummary(saved, wasEdited);
  }

  resetPatientForm();
  renderLiveBanner();
  renderMyAppointments();
}

function handleMyTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const id = button.dataset.id;
  const hospital = HospitalSystem.getInstance();
  const booking = hospital.getAppointmentById(id);
  if (!booking || booking.patientUsername !== currentPatient.username) return;

  if (action === "edit") {
    startPatientEdit(id);
  } else if (action === "cancel") {
    const confirmed = window.confirm(`Cancel your booking ${booking.queueNumber}?`);
    if (confirmed) {
      hospital.deleteBooking(id);
      if (editingId === id) {
        resetPatientForm();
      }
      renderLiveBanner();
      renderMyAppointments();
    }
  }
}

function applyPreselectedQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const deptId = params.get("dept");
  const doctorName = params.get("doctor");

  if (deptId) {
    document.getElementById("patient-dept").value = deptId;
    populateDoctorOptions(document.getElementById("patient-doctor"), deptId, doctorName || "");
    updatePatientFee();
  }
}

function initPatientPortal() {
  currentPatient = AuthSystem.requireRole(["patient"]);
  if (!currentPatient) return;

  document.getElementById("user-greeting").textContent = currentPatient.fullName;
  document.getElementById("welcome-name").textContent = currentPatient.fullName;

  populateDepartmentOptions(document.getElementById("patient-dept"));
  resetPatientForm();
  applyPreselectedQueryParams();

  // Show the patient's latest ticket automatically if they already have a booking
  const myBookings = HospitalSystem.getInstance().getAppointmentsByUser(currentPatient.username);
  if (myBookings.length > 0) {
    showTicketSummary(myBookings[myBookings.length - 1], false);
  }

  renderLiveBanner();
  renderMyAppointments();
  renderFooterYear();

  document.getElementById("patient-dept").addEventListener("change", function (event) {
    populateDoctorOptions(document.getElementById("patient-doctor"), event.target.value, "");
    updatePatientFee();
  });

  document.getElementById("appointment-form").addEventListener("submit", handlePatientSubmit);
  document.getElementById("cancel-edit-btn").addEventListener("click", resetPatientForm);
  document.getElementById("my-appointments-tbody").addEventListener("click", handleMyTableAction);

  document.getElementById("logout-btn").addEventListener("click", function () {
    AuthSystem.logout();
    window.location.href = "index.html";
  });
}

document.addEventListener("DOMContentLoaded", initPatientPortal);
