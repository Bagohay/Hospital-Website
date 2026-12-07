/* =============================================================
   SIMPLE ROLE AUTHENTICATION (Frontend Demo)
   Handles Patient, Doctor, and Admin login, patient sign-up,
   session checks, and logout using browser localStorage.
   ============================================================= */

const AuthSystem = (function () {
  function loadUsers() {
    try {
      const saved = localStorage.getItem(USERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (error) {
      // Fall back to default users
    }

    saveUsers(defaultUsers);
    return [...defaultUsers];
  }

  function saveUsers(userList) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(userList));
    } catch (error) {
      // Ignore storage errors
    }
  }

  function getCurrentUser() {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      return null;
    }
  }

  function setCurrentUser(user) {
    try {
      const safeSession = {
        username: user.username,
        fullName: user.fullName,
        role: user.role
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeSession));
    } catch (error) {
      // Ignore storage errors
    }
  }

  function login(username, password) {
    const users = loadUsers();
    const cleanUsername = username.trim().toLowerCase();

    const matchedUser = users.find(function (u) {
      return u.username.toLowerCase() === cleanUsername && u.password === password;
    });

    if (!matchedUser) {
      return { ok: false, message: "Invalid username or password." };
    }

    setCurrentUser(matchedUser);
    return { ok: true, user: matchedUser };
  }

  function registerPatient(fullName, username, password) {
    const cleanName = fullName.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (cleanName.length < 2) {
      return { ok: false, message: "Please enter your full name." };
    }
    if (cleanUsername.length < 3) {
      return { ok: false, message: "Username must be at least 3 characters." };
    }
    if (password.length < 4) {
      return { ok: false, message: "Password must be at least 4 characters." };
    }

    const users = loadUsers();
    const alreadyExists = users.some(function (u) {
      return u.username.toLowerCase() === cleanUsername;
    });

    if (alreadyExists) {
      return { ok: false, message: "That username is already taken." };
    }

    // Use the Factory function to build the new patient account
    const newUser = createUser(cleanName, cleanUsername, password, "patient");
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);

    return { ok: true, user: newUser };
  }

  function logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (error) {
      // Ignore storage errors
    }
  }

  function getPortalUrl(role) {
    return role === "admin" || role === "doctor" ? "admin.html" : "patient.html";
  }

  // Redirect to login.html if the user is not signed in with an allowed role
  function requireRole(allowedRoles) {
    const user = getCurrentUser();
    if (!user || !allowedRoles.includes(user.role)) {
      window.location.href = "login.html";
      return null;
    }
    return user;
  }

  return {
    getCurrentUser: getCurrentUser,
    login: login,
    registerPatient: registerPatient,
    logout: logout,
    getPortalUrl: getPortalUrl,
    requireRole: requireRole
  };
})();
