/* =============================================================
   TOPIC 1, 2 & 5: VARIABLES, ARRAYS, AND OBJECTS
   Stores hospital configuration, departments, doctors,
   demo user accounts, and starter queue records.
   ============================================================= */

// 1. VARIABLES (var, const, let)
var hospitalName = "MedCare General Hospital"; // var: function-scoped example

const OPENING_HOUR = 7;          // 7:00 AM
const CLOSING_HOUR = 19;         // 7:00 PM
const BASE_CONSULT_FEE = 300;    // Default fee in PHP

const APPOINTMENTS_KEY = "medcare_appointments_v2";
const DOCTORS_KEY = "medcare_doctors_v2";
const USERS_KEY = "medcare_users_v2";
const SESSION_KEY = "medcare_current_user_v2";

let selectedDoctorFilter = "All";
let selectedStatusFilter = "All";

// 2. ARRAYS OF OBJECTS — Departments
const departments = [
  {
    id: "cardiology",
    name: "Cardiology",
    description: "Heart health checks, ECGs, and ongoing cardiac care.",
    fee: 500,
    icon: "heart"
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

// 3. ARRAYS OF OBJECTS — Default Doctors
const defaultDoctors = [
  {
    id: "doc-1",
    name: "Dr. Ana Reyes",
    specialty: "Cardiology",
    departmentId: "cardiology",
    initials: "AR",
    available: true,
    bio: "12 years in cardiac care, focused on preventive heart health."
  },
  {
    id: "doc-2",
    name: "Dr. Miguel Santos",
    specialty: "Pediatrics",
    departmentId: "pediatrics",
    initials: "MS",
    available: true,
    bio: "Loves working with kids; specializes in early childhood care."
  },
  {
    id: "doc-3",
    name: "Dr. Liza Fernandez",
    specialty: "Orthopedics",
    departmentId: "orthopedics",
    initials: "LF",
    available: false,
    bio: "Sports injury specialist and joint-replacement surgeon."
  },
  {
    id: "doc-4",
    name: "Dr. Paolo Cruz",
    specialty: "Dermatology",
    departmentId: "dermatology",
    initials: "PC",
    available: true,
    bio: "Treats skin conditions from acne to chronic dermatitis."
  },
  {
    id: "doc-5",
    name: "Dr. Grace Villanueva",
    specialty: "General Medicine",
    departmentId: "general",
    initials: "GV",
    available: true,
    bio: "Family medicine physician for all-ages primary care."
  },
  {
    id: "doc-6",
    name: "Dr. Ramon Diaz",
    specialty: "Dental Care",
    departmentId: "dental",
    initials: "RD",
    available: true,
    bio: "General dentistry with a focus on painless procedures."
  },
  {
    id: "doc-7",
    name: "Dr. Carla Mendoza",
    specialty: "Cardiology",
    departmentId: "cardiology",
    initials: "CM",
    available: false,
    bio: "Interventional cardiologist handling complex cardiac cases."
  },
  {
    id: "doc-8",
    name: "Dr. Ben Aquino",
    specialty: "Pediatrics",
    departmentId: "pediatrics",
    initials: "BA",
    available: true,
    bio: "Pediatric care with an emphasis on developmental checkups."
  }
];

// 4. DEMO USER ACCOUNTS (frontend demo only — not for production security)
const defaultUsers = [
  {
    username: "admin",
    password: "admin123",
    fullName: "Admin Desk",
    role: "admin"
  },
  {
    username: "doctor",
    password: "doctor123",
    fullName: "Dr. Ana Reyes",
    role: "doctor"
  },
  {
    username: "patient",
    password: "patient123",
    fullName: "Juan Dela Cruz",
    role: "patient"
  }
];

// 5. SAMPLE APPOINTMENTS — loaded on first visit so the queue is ready to demo
const sampleAppointments = [
  {
    patientName: "Maria Clara",
    patientUsername: "maria",
    departmentId: "cardiology",
    doctorName: "Dr. Ana Reyes",
    priority: "Priority",
    status: "In Consultation"
  },
  {
    patientName: "Juan Dela Cruz",
    patientUsername: "patient",
    departmentId: "general",
    doctorName: "Dr. Grace Villanueva",
    priority: "Regular",
    status: "Waiting"
  },
  {
    patientName: "Elena Bautista",
    patientUsername: "elena",
    departmentId: "pediatrics",
    doctorName: "Dr. Miguel Santos",
    priority: "Priority",
    status: "Waiting"
  }
];
