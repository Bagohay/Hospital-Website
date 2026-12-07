/* =============================================================
   TOPIC 3: SHARED HELPER FUNCTIONS
   Small reusable formatting, icon, and UI helper functions
   shared across the Landing, Login, Patient, and Admin pages.
   ============================================================= */

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatFee(amount) {
  return "₱" + Number(amount).toLocaleString("en-PH");
}

function formatDate(isoDate) {
  if (!isoDate) return "—";
  const date = new Date(isoDate + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getTodayDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDepartmentFee(deptId) {
  const found = departments.find(function (dept) {
    return dept.id === deptId;
  });
  return found ? found.fee : BASE_CONSULT_FEE;
}

function isHospitalOpenNow() {
  const currentHour = new Date().getHours();
  return currentHour >= OPENING_HOUR && currentHour < CLOSING_HOUR;
}

function getStatusBadgeClass(status) {
  if (status === "In Consultation") return "status-serving";
  if (status === "Completed") return "status-completed";
  return "status-waiting";
}

function deptIconSvg(icon) {
  const icons = {
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    child: '<circle cx="12" cy="7" r="3.2"/><path d="M6 21c0-3.3 2.7-6 6-6s6 2.7 6 6"/>',
    bone: '<path d="M17 6.5c1-1 2.6-1 3.5 0 1 1 1 2.5 0 3.5.3.3.7 0 1 1 1 2.5 0 3.5-1 3.5-1 1-2.5 1-3.5 0L7 6c-1-1-2.5-1-3.5 0-1 1-1 2.5 0 3.5-1 1-1 2.5 0 3.5s2.5 1 3.5 0Z"/>',
    skin: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    cross: '<path d="M12 5v14M5 12h14"/>',
    tooth: '<path d="M8 3c1.2 0 1.7 1 2.6 1s1.7-1 2.6-1c2.4 0 3.8 2.1 3.8 4.8 0 3-1.2 5-1.9 8.4-.3 1.6-1 2.8-2 2.8s-1.4-1.7-1.7-3.4c-.2-1.2-.6-1.7-1.4-1.7s-1.2.5-1.4 1.7c-.3 1.7-.7 3.4-1.7 3.4s-1.7-1.2-2-2.8C4.2 12.8 3 10.8 3 7.8 3 5.1 5.6 3 8 3Z"/>'
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[icon] || icons.cross}</svg>`;
}

function populateDepartmentOptions(selectElement) {
  selectElement.innerHTML = '<option value="">Select a department...</option>';
  departments.forEach(function (dept) {
    const option = document.createElement("option");
    option.value = dept.id;
    option.textContent = `${dept.name} (${formatFee(dept.fee)})`;
    selectElement.appendChild(option);
  });
}

function populateDoctorOptions(selectElement, deptId, chosenDoctor) {
  const doctors = HospitalSystem.getInstance().getDoctors();
  selectElement.innerHTML = '<option value="Any Available Doctor">Any Available Doctor</option>';

  const matching = deptId
    ? doctors.filter(function (doc) {
        return doc.departmentId === deptId;
      })
    : doctors;

  matching.forEach(function (doc) {
    const option = document.createElement("option");
    option.value = doc.name;
    option.textContent = doc.available ? doc.name : `${doc.name} (Busy today)`;
    selectElement.appendChild(option);
  });

  if (chosenDoctor) {
    selectElement.value = chosenDoctor;
  }
}

function renderFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
