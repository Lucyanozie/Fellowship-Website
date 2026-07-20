// auth.js
// Shared authentication logic for House Of David admin dashboard.
// Single preset admin account — no public registration.

const ADMIN_CREDENTIALS = {
  email: "admin@houseofdavidmissions.org", 
  password: "House21."          
};

const SESSION_KEY = "hodm_session";

// --- LOGIN (used on login.html) ---
function loginAdmin(email, password) {
  if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
    localStorage.setItem(SESSION_KEY, "true");
    return { success: true };
  }
  return { success: false, message: "Invalid email or password." };
}

// --- LOGOUT (call from a logout button on any dashboard page) ---
function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}

// --- Call at the top of every dashboard-*.html page ---
function requireAuth() {
  const isLoggedIn = localStorage.getItem(SESSION_KEY) === "true";
  if (!isLoggedIn) {
    window.location.href = "login.html";
  }
}

// --- Call at the top of login.html ---
function redirectIfLoggedIn() {
  const isLoggedIn = localStorage.getItem(SESSION_KEY) === "true";
  if (isLoggedIn) {
    window.location.href = "dashboard.html";
  }
}