# MedCare General Hospital

A plain HTML, CSS, and JavaScript recreation of the supplied `0823(1).mp4` project.

## Run

Open `index.html` in your browser, or open this folder in VS Code and use **Open with Live Server** on `index.html`. No installation, build step, internet connection, or database is needed.

## Files

- `index.html`: navigation, hero, department and doctor sections, booking form, and footer.
- `style.css`: reference styling and responsive phone/tablet layouts.
- `script.js`: variables, department and doctor object arrays, rendering functions, filters, fees, validation, and appointment confirmation.

The readable JavaScript in the recording was transcribed, including the six departments, eight doctor profiles, prices, status logic, and booking functions. HTML and CSS were reconstructed from the visible page; source not visible in the recording cannot be guaranteed identical. Keyboard focus and accessible form feedback have also been included.

The date, year, and outpatient status use the browser's current local time, as in the original. Outpatient hours are 7 AM–7 PM. The initial statistics are the original demo values (128 patients, 9 doctors on duty, 14 beds), even though the directory lists eight profiles.

Bookings are demonstration data held only in memory and cleared on reload. A successful booking displays its reference, patient, department, date, and fee and increases the patient counter. It does not make a real appointment.
