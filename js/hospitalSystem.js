/* =============================================================
   TOPIC 6: SINGLETON PATTERN + BASIC CRUD + QUEUING
   HospitalSystem ensures ONLY ONE central instance manages all
   appointments, doctor availability, queue order, and stats.
   ============================================================= */

const HospitalSystem = (function () {
  let instance = null;

  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function createInstance() {
    let appointments = [];
    let doctorsList = [];
    let nextQueueOrder = 1;

    function saveAppointments() {
      try {
        localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify({
          appointments: appointments,
          nextQueueOrder: nextQueueOrder
        }));
      } catch (error) {
        // Ignore storage errors
      }
    }

    function saveDoctors() {
      try {
        localStorage.setItem(DOCTORS_KEY, JSON.stringify(doctorsList));
      } catch (error) {
        // Ignore storage errors
      }
    }

    function loadDoctors() {
      try {
        const saved = localStorage.getItem(DOCTORS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            doctorsList = parsed;
            return;
          }
        }
      } catch (error) {
        // Fall back to defaults
      }

      doctorsList = defaultDoctors.map(function (doc) {
        return { ...doc };
      });
      saveDoctors();
    }

    function resetToSampleData() {
      appointments = [];
      nextQueueOrder = 1;
      const today = getTodayISO();

      sampleAppointments.forEach(function (item) {
        const ticket = createAppointment({
          patientName: item.patientName,
          patientUsername: item.patientUsername,
          departmentId: item.departmentId,
          doctorName: item.doctorName,
          date: today,
          priority: item.priority,
          status: item.status,
          queueOrder: nextQueueOrder
        });
        nextQueueOrder += 1;
        appointments.push(ticket);
      });

      saveAppointments();
    }

    function loadAppointments() {
      try {
        const saved = localStorage.getItem(APPOINTMENTS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.appointments)) {
            appointments = parsed.appointments;
            nextQueueOrder = parsed.nextQueueOrder || appointments.length + 1;
            return;
          }
        }
      } catch (error) {
        // Fall back to sample appointments
      }

      resetToSampleData();
    }

    loadDoctors();
    loadAppointments();

    return {
      getHospitalName() {
        return hospitalName;
      },

      /* --- DOCTORS --- */
      getDoctors() {
        return doctorsList.map(function (doc) {
          return { ...doc };
        });
      },

      toggleDoctorAvailability(doctorId) {
        const target = doctorsList.find(function (doc) {
          return doc.id === doctorId;
        });
        if (!target) return null;

        target.available = !target.available;
        saveDoctors();
        return target;
      },

      /* --- CREATE --- */
      createBooking(formValues) {
        const newAppointment = createAppointment({
          patientName: formValues.patientName,
          patientUsername: formValues.patientUsername || "walkin",
          departmentId: formValues.departmentId,
          doctorName: formValues.doctorName,
          date: formValues.date,
          priority: formValues.priority,
          status: "Waiting",
          queueOrder: nextQueueOrder
        });

        nextQueueOrder += 1;
        appointments.push(newAppointment);
        saveAppointments();
        return newAppointment;
      },

      /* --- READ --- */
      getAllAppointments() {
        return [...appointments];
      },

      getAppointmentsByUser(username) {
        const cleanUser = String(username || "").toLowerCase();
        return appointments.filter(function (item) {
          return String(item.patientUsername || "").toLowerCase() === cleanUser;
        });
      },

      getAppointmentById(id) {
        return appointments.find(function (item) {
          return item.id === id;
        });
      },

      /* --- UPDATE --- */
      updateBooking(id, updatedValues) {
        const index = appointments.findIndex(function (item) {
          return item.id === id;
        });
        if (index === -1) return null;

        const existing = appointments[index];
        const updated = createAppointment({
          id: existing.id,
          queueOrder: existing.queueOrder,
          queueNumber: existing.queueNumber,
          patientUsername: existing.patientUsername,
          bookedAt: existing.bookedAt,
          status: existing.status,
          patientName: updatedValues.patientName,
          departmentId: updatedValues.departmentId,
          doctorName: updatedValues.doctorName,
          date: updatedValues.date,
          priority: updatedValues.priority
        });

        appointments[index] = updated;
        saveAppointments();
        return updated;
      },

      updateStatus(id, newStatus) {
        const target = this.getAppointmentById(id);
        if (!target) return null;

        if (newStatus === "In Consultation") {
          appointments.forEach(function (item) {
            if (item.status === "In Consultation" && item.id !== id) {
              item.status = "Completed";
            }
          });
        }

        target.status = newStatus;
        saveAppointments();
        return target;
      },

      /* --- DELETE --- */
      deleteBooking(id) {
        const index = appointments.findIndex(function (item) {
          return item.id === id;
        });
        if (index === -1) return false;

        appointments.splice(index, 1);
        saveAppointments();
        return true;
      },

      /* --- QUEUE MANAGEMENT --- */
      getNowServing() {
        return appointments.find(function (item) {
          return item.status === "In Consultation";
        }) || null;
      },

      getNextInQueue() {
        const waitingList = appointments.filter(function (item) {
          return item.status === "Waiting";
        });

        if (waitingList.length === 0) return null;

        // Priority patients go first, then lower queueOrder
        waitingList.sort(function (a, b) {
          if (a.priority !== b.priority) {
            return a.priority === "Priority" ? -1 : 1;
          }
          return a.queueOrder - b.queueOrder;
        });

        return waitingList[0];
      },

      callNextPatient() {
        const current = this.getNowServing();
        if (current) {
          current.status = "Completed";
        }

        const nextPatient = this.getNextInQueue();
        if (nextPatient) {
          nextPatient.status = "In Consultation";
        }

        saveAppointments();
        return nextPatient;
      },

      completeCurrentPatient() {
        const current = this.getNowServing();
        if (!current) return null;

        current.status = "Completed";
        saveAppointments();
        return current;
      },

      /* --- LIVE STATS --- */
      getStats() {
        const waitingCount = appointments.filter(function (a) {
          return a.status === "Waiting";
        }).length;

        const servingCount = appointments.filter(function (a) {
          return a.status === "In Consultation";
        }).length;

        const completedCount = appointments.filter(function (a) {
          return a.status === "Completed";
        }).length;

        const availableDoctors = doctorsList.filter(function (d) {
          return d.available;
        }).length;

        return {
          totalBookings: appointments.length,
          waiting: waitingCount,
          serving: servingCount,
          completed: completedCount,
          availableDoctors: availableDoctors,
          totalDoctors: doctorsList.length
        };
      },

      resetDemoData() {
        resetToSampleData();
      }
    };
  }

  return {
    getInstance() {
      if (!instance) {
        instance = createInstance();
      }
      return instance;
    }
  };
})();
