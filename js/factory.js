/* =============================================================
   TOPIC 4: FACTORY PATTERN
   Factory functions build standardized appointment and user
   objects so every record follows the same clean shape.
   ============================================================= */

function formatQueueNumber(number) {
  return "Q-" + String(number).padStart(3, "0");
}

function generateBookingId(number) {
  const randomPart = Math.floor(100 + Math.random() * 900);
  return "MC-" + String(number).padStart(3, "0") + randomPart;
}

// Factory 1: Creates a standardized Appointment / Queue Ticket object
function createAppointment(details) {
  const deptObj = departments.find(function (dept) {
    return dept.id === details.departmentId;
  });

  const departmentName = deptObj ? deptObj.name : "General Medicine";
  const consultationFee = deptObj ? deptObj.fee : BASE_CONSULT_FEE;
  const queueNum = details.queueOrder || 1;

  return {
    id: details.id || generateBookingId(queueNum),
    queueOrder: queueNum,
    queueNumber: details.queueNumber || formatQueueNumber(queueNum),
    patientName: details.patientName.trim(),
    patientUsername: details.patientUsername || "walkin",
    departmentId: details.departmentId,
    department: departmentName,
    doctorName: details.doctorName || "Any Available Doctor",
    date: details.date,
    priority: details.priority || "Regular",
    fee: consultationFee,
    status: details.status || "Waiting",
    bookedAt: details.bookedAt || new Date().toISOString()
  };
}

// Factory 2: Creates a standardized User account object
function createUser(fullName, username, password, role) {
  return {
    fullName: fullName.trim(),
    username: username.trim().toLowerCase(),
    password: password,
    role: role || "patient"
  };
}
