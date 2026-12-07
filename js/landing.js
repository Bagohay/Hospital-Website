/* =============================================================
   LANDING PAGE LOGIC (index.html)
   Renders public hospital status, departments, doctors directory,
   and updates the header based on who is logged in.
   ============================================================= */

function buildBookingLink(deptId, doctorName) {
  const user = AuthSystem.getCurrentUser();
  const params = new URLSearchParams();
  if (deptId) params.set("dept", deptId);
  if (doctorName) params.set("doctor", doctorName);

  const query = params.toString() ? "?" + params.toString() : "";

  if (user && user.role === "patient") {
    return "patient.html" + query;
  }
  return "login.html" + query;
}

function renderHeaderAuth() {
  const user = AuthSystem.getCurrentUser();
  const actionsBox = document.getElementById("header-auth-actions");

  if (user) {
    const portalUrl = AuthSystem.getPortalUrl(user.role);
    const roleLabel = user.role === "patient" ? "Patient Portal" : "Staff Dashboard";
    actionsBox.innerHTML = `
      <a class="button header-book" href="${portalUrl}">${roleLabel}</a>
      <button type="button" class="button button-outline header-book" id="landing-logout-btn">Logout</button>
    `;

    document.getElementById("landing-logout-btn").addEventListener("click", function () {
      AuthSystem.logout();
      window.location.reload();
    });
  } else {
    actionsBox.innerHTML = `
      <a class="button button-outline header-book" href="login.html">Login</a>
      <a class="button header-book" href="login.html">Book Now</a>
    `;
  }
}

function renderHeroSummary() {
  const hospital = HospitalSystem.getInstance();
  const stats = hospital.getStats();
  const nowServing = hospital.getNowServing();

  document.getElementById("stat-serving").textContent = nowServing
    ? nowServing.queueNumber
    : "None right now";
  document.getElementById("stat-waiting").textContent = stats.waiting;
  document.getElementById("stat-completed").textContent = stats.completed;
  document.getElementById("stat-doctors").textContent =
    `${stats.availableDoctors} / ${stats.totalDoctors}`;

  const today = new Date();
  document.getElementById("stat-date").textContent = today.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });

  const statusText = document.getElementById("status-text");
  statusText.textContent = isHospitalOpenNow()
    ? "Outpatient clinics open (7:00 AM – 7:00 PM)"
    : "Outpatient closed — 24/7 Emergency open";
}

function renderDepartments() {
  const grid = document.getElementById("dept-grid");
  grid.innerHTML = "";

  departments.forEach(function (dept) {
    const card = document.createElement("div");
    card.className = "dept-card";
    const link = buildBookingLink(dept.id, "");

    card.innerHTML = `
      <div class="dept-icon">${deptIconSvg(dept.icon)}</div>
      <h3>${escapeHtml(dept.name)}</h3>
      <p>${escapeHtml(dept.description)}</p>
      <div class="dept-footer">
        <span class="dept-meta">Fee: ${formatFee(dept.fee)}</span>
        <a class="link-btn" href="${link}">Book →</a>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderDoctorFilters() {
  const doctors = HospitalSystem.getInstance().getDoctors();
  const row = document.getElementById("filter-row");
  const specialties = ["All", ...new Set(doctors.map(function (doc) {
    return doc.specialty;
  }))];

  row.innerHTML = "";
  specialties.forEach(function (spec) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn" + (spec === selectedDoctorFilter ? " active" : "");
    btn.textContent = spec;
    btn.setAttribute("aria-pressed", String(spec === selectedDoctorFilter));

    btn.addEventListener("click", function () {
      selectedDoctorFilter = spec;
      renderDoctorFilters();
      renderDoctors();
    });

    row.appendChild(btn);
  });
}

function renderDoctors() {
  const doctors = HospitalSystem.getInstance().getDoctors();
  const grid = document.getElementById("doctor-grid");

  const visibleDoctors = selectedDoctorFilter === "All"
    ? doctors
    : doctors.filter(function (doc) {
        return doc.specialty === selectedDoctorFilter;
      });

  grid.innerHTML = "";

  visibleDoctors.forEach(function (doc) {
    const card = document.createElement("div");
    card.className = "doctor-card";
    const bookUrl = buildBookingLink(doc.departmentId, doc.name);

    card.innerHTML = `
      <div class="doctor-avatar">${escapeHtml(doc.initials)}</div>
      <h3>${escapeHtml(doc.name)}</h3>
      <div class="doctor-spec">${escapeHtml(doc.specialty)}</div>
      <p>${escapeHtml(doc.bio)}</p>
      <div class="doctor-bottom">
        <div class="doctor-avail">
          <span class="dot ${doc.available ? "" : "busy"}"></span>
          ${doc.available ? "Available today" : "Fully booked"}
        </div>
        ${doc.available
          ? `<a class="doctor-book-btn" href="${bookUrl}">Book</a>`
          : ""}
      </div>
    `;
    grid.appendChild(card);
  });
}

function initLandingPage() {
  const hospital = HospitalSystem.getInstance();
  document.title = hospital.getHospitalName() + " — Online Appointments & Queuing";

  renderHeaderAuth();
  renderHeroSummary();
  renderDepartments();
  renderDoctorFilters();
  renderDoctors();
  renderFooterYear();

  // Hero "Book an Appointment" button goes straight to patient portal if already signed in
  const heroBookBtn = document.getElementById("hero-book-btn");
  heroBookBtn.href = buildBookingLink("", "");
}

document.addEventListener("DOMContentLoaded", initLandingPage);
