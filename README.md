# MedCare General Hospital — Multi-Page Booking & Queue System

A clean, readable hospital website system built with plain HTML, CSS, and Vanilla JavaScript (no frameworks, build steps, or backend required).

## Pages & Roles

1. **`index.html` — Public Landing Page**
   - Displays live hospital status (open/closed based on 7:00 AM – 7:00 PM clinic hours), live queue summary, departments, and filterable doctors directory.
2. **`login.html` — Login & Patient Sign-Up**
   - Clean role-based login for **Patient**, **Doctor**, and **Admin**, plus 1-step **Patient Sign Up**.
3. **`patient.html` — Patient Portal**
   - Live read-only **Now Serving** banner, simple booking form with instant Queue Ticket (`Q-001`, `Q-002`, ...), and **My Appointments** table to view, edit, or cancel own waiting bookings.
4. **`admin.html` — Admin / Doctor Dashboard**
   - Live **Now Serving** & **Next in Line** monitor with **Call Next Patient** (priority-first ordering) and **Mark Completed**.
   - Full CRUD table for all appointments (Add Walk-In, Search, Status Filters, Serve, Done, Edit, Delete, Reset Sample Data).
   - Live **Doctor Availability** toggle panel.

## Demo Login Accounts

Use these accounts on `login.html` to test each role:

| Role | Display Name | Username | Password | Opens | Access / Features |
|---|---|---|---|---|---|
| **Patient** | Juan Dela Cruz | `patient` | `patient123` | `patient.html` | Book appointments, receive queue ticket, edit or cancel own `Waiting` bookings |
| **Doctor** | Dr. Ana Reyes | `doctor` | `doctor123` | `admin.html` | Call next patient, mark consultations done, manage records, toggle doctor availability |
| **Admin** | Admin Desk | `admin` | `admin123` | `admin.html` | Full queue controls, walk-in bookings, search/edit/delete all records, toggle doctor availability |

*(Patients can also create a new account anytime using the **Patient Sign Up** tab on `login.html`.)*

## Project Structure

```text
Javacsript_Activity/
├── index.html              # Public landing page
├── login.html              # Login & patient sign-up page
├── patient.html            # Patient portal (booking + own records)
├── admin.html              # Admin & doctor dashboard (queue + full CRUD + doctors)
├── style.css               # Shared, organized responsive stylesheet
├── README.md               # Project documentation
└── js/
    ├── data.js             # Variables, departments, doctors, demo users, starter queue
    ├── factory.js          # Factory Pattern: createAppointment() & createUser()
    ├── auth.js             # Simple role authentication & session helper
    ├── hospitalSystem.js   # Singleton Pattern: HospitalSystem + Queue + CRUD + doctors
    ├── helpers.js          # Shared formatting, SVG icons, and dropdown helpers
    ├── landing.js          # Landing page UI script
    ├── login.js            # Login & registration page script
    ├── patient.js          # Patient portal UI script
    └── admin.js            # Admin & doctor dashboard UI script
```

## JavaScript Topics Covered

| # | Topic | File(s) | Implementation |
|---|---|---|---|
| 1 | **Arrays** | `js/data.js`, `js/hospitalSystem.js`, `js/auth.js` | `departments`, `defaultDoctors`, `defaultUsers`, `appointments`, plus `.forEach()`, `.map()`, `.filter()`, `.find()`, `.findIndex()`, `.some()`, `.sort()`, `.push()`, `.splice()` |
| 2 | **Objects** | `js/data.js`, `js/factory.js`, `js/helpers.js` | Department, doctor, user, appointment, stats objects, and SVG icon lookup map |
| 3 | **Functions** | `js/helpers.js`, `js/landing.js`, `js/login.js`, `js/patient.js`, `js/admin.js` | Short, single-purpose rendering, validation, and CRUD handler functions |
| 4 | **Factory Pattern** | `js/factory.js` | `createAppointment(details)` and `createUser(fullName, username, password, role)` |
| 5 | **JavaScript Basics (Variables)** | `js/data.js` | `var hospitalName`, `const` settings/storage keys, and `let` UI filter state |
| 6 | **Singleton Pattern** | `js/hospitalSystem.js` | `HospitalSystem.getInstance()` ensures one central manager for bookings, queue order, doctor availability, and live stats |

## How to Run

Double-click `index.html` to open it in any browser, or open the folder in VS Code and use **Open with Live Server**.
