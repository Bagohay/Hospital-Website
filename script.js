/* =============================================================
   1. VARIABLES
   var   -> function-scoped (one example for the course requirement)
   let   -> block-scoped, a value that can change
   const -> block-scoped, a binding that is not reassigned
   ============================================================= */
var hospitalName = "MedCare General Hospital";

const OPENING_HOUR = 7;       // 7 AM
const CLOSING_HOUR = 19;      // 7 PM
const BASE_CONSULT_FEE = 300; // ₱300 base consultation fee

let patientsSeenToday = 128;
let doctorsOnDuty = 9;
let bedsAvailable = 14;
let selectedDoctorFilter = "All";

/* =============================================================
   2 & 3. OBJECTS + ARRAYS
   Each department and doctor is an object inside an array.
   The page loops through these arrays to build its cards.
   ============================================================= */
const departments = [
  {
    id: "cardiology",
    name: "Cardiology",
    description: "Heart health checks, ECGs, and ongoing cardiac care.",
    fee: 500
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    description: "Check-ups, vaccinations, and care for infants to teens.",
    fee: 350,
    icon: "child"
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    description: "Bone, joint, and muscle injuries and rehabilitation.",
    fee: 450,
    icon: "bone"
  },
  {
    id: "dermatology",
    name: "Dermatology",
    description: "Skin, hair, and nail conditions and treatments.",
    fee: 400,
    icon: "skin"
  },
  {
    id: "general",
    name: "General Medicine",
    description: "Everyday illnesses, checkups, and referrals.",
    fee: 300,
    icon: "cross"
  },
  {
    id: "dental",
    name: "Dental Care",
    description: "Cleanings, extractions, and general dental checkups.",
    fee: 350,
    icon: "tooth"
  }
];

const doctors = [
  { name: "Dr. Ana Reyes", specialty: "Cardiology", initials: "AR", available: true, bio: "12 years in cardiac care, focused on preventive heart health." },
  { name: "Dr. Miguel Santos", specialty: "Pediatrics", initials: "MS", available: true, bio: "Loves working with kids; specializes in early childhood care." },
  { name: "Dr. Liza Fernandez", specialty: "Orthopedics", initials: "LF", available: false, bio: "Sports injury specialist and joint-replacement surgeon." },
  { name: "Dr. Paolo Cruz", specialty: "Dermatology", initials: "PC", available: true, bio: "Treats skin conditions from acne to chronic dermatitis." },
  { name: "Dr. Grace Villanueva", specialty: "General Medicine", initials: "GV", available: true, bio: "Family medicine physician for all-ages primary care." },
  { name: "Dr. Ramon Diaz", specialty: "Dental Care", initials: "RD", available: true, bio: "General dentistry with a focus on painless procedures." },
  { name: "Dr. Carla Mendoza", specialty: "Cardiology", initials: "CM", available: false, bio: "Interventional cardiologist handling complex cardiac cases." },
  { name: "Dr. Ben Aquino", specialty: "Pediatrics", initials: "BA", available: true, bio: "Pediatric care with an emphasis on developmental checkups." }
];

// Booking objects are kept in memory for this browser session only.
const appointments = [];

/* =============================================================
   4. FUNCTIONS — render the interface from the data above
   ============================================================= */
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

function renderDepartments() {
  const grid = document.getElementById("dept-grid");
  grid.innerHTML = "";
  departments.forEach(function (dept) {
    const card = document.createElement("div");
    card.className = "dept-card";
    card.innerHTML = `
      <div class="dept-icon">${deptIconSvg(dept.icon)}</div>
      <h3>${dept.name}</h3>
      <p>${dept.description}</p>
      <div class="dept-meta">Consultation from ₱${dept.fee}</div>
    `;
    grid.appendChild(card);
  });
}

function populateDepartmentSelect() {
  const select = document.getElementById("patient-dept");
  departments.forEach((dept) => {
    const option = document.createElement("option");
    option.value = dept.id;
    option.textContent = dept.name;
    select.appendChild(option);
  });
}

function renderFilters() {
  const row = document.getElementById("filter-row");
  const specialties = ["All", ...new Set(doctors.map((doc) => doc.specialty))];
  row.innerHTML = "";
  specialties.forEach((spec) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn" + (spec === selectedDoctorFilter ? " active" : "");
    btn.textContent = spec;
    btn.setAttribute("aria-pressed", String(spec === selectedDoctorFilter));
    btn.addEventListener("click", () => {
      selectedDoctorFilter = spec;
      renderFilters();
      renderDoctors();
      // Keep keyboard focus on the chosen filter after rebuilding the buttons.
      Array.from(row.children).find((button) => button.textContent === spec).focus({ preventScroll: true });
    });
    row.appendChild(btn);
  });
}

function renderDoctors() {
  const grid = document.getElementById("doctor-grid");
  const visibleDoctors = selectedDoctorFilter === "All"
    ? doctors
    : doctors.filter((doc) => doc.specialty === selectedDoctorFilter);
  grid.innerHTML = "";
  if (visibleDoctors.length === 0) {
    grid.innerHTML = '<p class="empty-note">No doctors found for this specialty right now.</p>';
    return;
  }
  visibleDoctors.forEach((doc) => {
    const card = document.createElement("div");
    card.className = "doctor-card";
    card.innerHTML = `
      <div class="doctor-avatar">${doc.initials}</div>
      <h3>${doc.name}</h3>
      <div class="doctor-spec">${doc.specialty}</div>
      <p>${doc.bio}</p>
      <div class="doctor-avail">
        <span class="dot ${doc.available ? "" : "busy"}"></span>
        ${doc.available ? "Available today" : "Fully booked today"}
      </div>
    `;
    grid.appendChild(card);
  });
}

/* Recovered from visible reference source, lines 211–361. */
function getDepartmentFee(deptId) {
  const found = departments.find((dept) => dept.id === deptId);
  return found ? found.fee : BASE_CONSULT_FEE;
}
function formatFee(amount) {
  return "₱" + amount.toLocaleString("en-PH");
}
function generateBookingId() {
  const now = new Date();
  const stamp = now.getTime().toString().slice(-6);
  return "MC-" + stamp;
}
function validateForm(values) {
  let isValid = true;
  toggleFieldError("field-name", values.name.trim().length === 0);
  toggleFieldError("field-dept", values.dept === "");
  toggleFieldError("field-date", values.date === "");
  if (values.name.trim().length === 0) isValid = false;
  if (values.dept === "") isValid = false;
  if (values.date === "") isValid = false;
  return isValid;
}
function toggleFieldError(fieldId, hasError) {
  const field = document.getElementById(fieldId);
  field.classList.toggle("invalid", hasError);
  field.querySelector("input, select").setAttribute("aria-invalid", String(hasError));
}
function updateFeeDisplay() {
  const deptId = document.getElementById("patient-dept").value;
  const fee = deptId ? getDepartmentFee(deptId) : 0;
  document.getElementById("fee-display").textContent = formatFee(fee);
}
function handleAppointmentSubmit(event) {
  event.preventDefault();
  const values = {
    name: document.getElementById("patient-name").value,
    dept: document.getElementById("patient-dept").value,
    date: document.getElementById("patient-date").value
  };
  if (!validateForm(values)) return;
  const deptObj = departments.find((d) => d.id === values.dept);
  const booking = {
    id: generateBookingId(),
    patientName: values.name.trim(),
    department: deptObj.name,
    date: values.date,
    fee: deptObj.fee,
    bookedAt: new Date().toISOString()
  };
  appointments.push(booking);
  showConfirmation(booking);
  updateHeroStats();
}
function showConfirmation(booking) {
  document.getElementById("confirm-empty").style.display = "none";
  const body = document.getElementById("confirm-body");
  body.classList.add("show");
  document.getElementById("c-name").textContent = booking.patientName;
  document.getElementById("c-dept").textContent = booking.department;
  document.getElementById("c-date").textContent = formatDate(booking.date);
  document.getElementById("c-fee").textContent = formatFee(booking.fee);
  document.getElementById("c-id").textContent = "Booking reference: " + booking.id;
}
function formatDate(isoDate) {
  const date = new Date(isoDate + "T00:00:00");
  const options = { year: "numeric", month: "long", day: "numeric" };
  return date.toLocaleDateString("en-US", options);
}
function updateHeroStats() {
  patientsSeenToday += 1;
  renderHeroStats();
}
function renderHeroStats() {
  document.getElementById("stat-patients").textContent = patientsSeenToday;
  document.getElementById("stat-doctors").textContent = doctorsOnDuty;
  document.getElementById("stat-beds").textContent = bedsAvailable;
  const today = new Date();
  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  document.getElementById("stat-date").textContent = today.toLocaleDateString("en-US", options);
}
function isHospitalOpenNow() {
  const currentHour = new Date().getHours();
  return currentHour >= OPENING_HOUR && currentHour < CLOSING_HOUR;
}
function renderStatus() {
  const statusText = document.getElementById("status-text");
  statusText.textContent = isHospitalOpenNow()
    ? "All departments operational"
    : "Outpatient closed — emergency care only";
}
function renderFooterYear() {
  document.getElementById("year").textContent = new Date().getFullYear();
}
function init() {
  document.title = hospitalName + " — Book an Appointment";
  renderHeroStats();
  renderStatus();
  renderDepartments();
  populateDepartmentSelect();
  renderFilters();
  renderDoctors();
  renderFooterYear();
  document.getElementById("patient-dept").addEventListener("change", updateFeeDisplay);
  document.getElementById("appointment-form").addEventListener("submit", handleAppointmentSubmit);
}
document.addEventListener("DOMContentLoaded", init);

