/* =============================================================
   LOGIN & PATIENT REGISTRATION PAGE LOGIC (login.html)
   Supports Admin, Doctor, and Patient login plus 1-step Patient
   account registration.
   ============================================================= */

function getRedirectUrlForUser(user) {
  const baseUrl = AuthSystem.getPortalUrl(user.role);
  // Keep department/doctor pre-selection if the patient clicked "Book" from the landing page
  if (user.role === "patient" && window.location.search) {
    return baseUrl + window.location.search;
  }
  return baseUrl;
}

function showMessage(elementId, message) {
  const box = document.getElementById(elementId);
  box.textContent = message;
  box.classList.toggle("show", Boolean(message));
}

function switchAuthTab(tabName) {
  const isLogin = tabName === "login";

  document.getElementById("tab-login").classList.toggle("active", isLogin);
  document.getElementById("tab-register").classList.toggle("active", !isLogin);

  document.getElementById("login-form").classList.toggle("hidden", !isLogin);
  document.getElementById("register-form").classList.toggle("hidden", isLogin);

  showMessage("login-error", "");
  showMessage("register-error", "");
}

function renderActiveSessionNotice() {
  const user = AuthSystem.getCurrentUser();
  const notice = document.getElementById("session-notice");
  if (!user) {
    notice.classList.remove("show");
    return;
  }

  const portalUrl = AuthSystem.getPortalUrl(user.role);
  document.getElementById("session-notice-text").textContent =
    `Currently signed in as ${user.fullName} (${user.role}).`;
  document.getElementById("continue-portal-link").href = portalUrl;
  notice.classList.add("show");
}

function handleLoginSubmit(event) {
  event.preventDefault();

  const username = document.getElementById("login-username").value;
  const password = document.getElementById("login-password").value;

  const result = AuthSystem.login(username, password);
  if (!result.ok) {
    showMessage("login-error", result.message);
    return;
  }

  window.location.href = getRedirectUrlForUser(result.user);
}

function handleRegisterSubmit(event) {
  event.preventDefault();

  const fullName = document.getElementById("reg-name").value;
  const username = document.getElementById("reg-username").value;
  const password = document.getElementById("reg-password").value;

  const result = AuthSystem.registerPatient(fullName, username, password);
  if (!result.ok) {
    showMessage("register-error", result.message);
    return;
  }

  window.location.href = getRedirectUrlForUser(result.user);
}

function initLoginPage() {
  renderActiveSessionNotice();
  renderFooterYear();

  document.getElementById("tab-login").addEventListener("click", function () {
    switchAuthTab("login");
  });

  document.getElementById("tab-register").addEventListener("click", function () {
    switchAuthTab("register");
  });

  document.getElementById("login-form").addEventListener("submit", handleLoginSubmit);
  document.getElementById("register-form").addEventListener("submit", handleRegisterSubmit);

  document.getElementById("switch-account-btn").addEventListener("click", function () {
    AuthSystem.logout();
    renderActiveSessionNotice();
  });
}

document.addEventListener("DOMContentLoaded", initLoginPage);
