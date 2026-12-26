/* ==========================================================================
   Login Page Controller
   ========================================================================== */

(function () {
  "use strict";

  // Redirect already authenticated users
  const existing = HMS.getSession();
  if (existing) {
    window.location.href = existing.role === "patient" ? "patient-portal.html" : "dashboard.html";
    return;
  }

  const themeBtn = document.getElementById("loginThemeToggle");
  function syncThemeIcon() {
    themeBtn.innerHTML = HMS.getTheme() === "dark" ? HMS.ICONS.sun : HMS.ICONS.moon;
  }
  syncThemeIcon();
  themeBtn.addEventListener("click", () => {
    HMS.toggleTheme();
    syncThemeIcon();
  });

  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const errorBox = document.getElementById("loginError");

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.classList.remove("hidden");
  }

  function clearError() {
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
  }

  document.querySelectorAll(".demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      emailInput.value = btn.getAttribute("data-email");
      passwordInput.value = btn.getAttribute("data-password");
      clearError();
      const user = HMS.login(emailInput.value, passwordInput.value);
      if (user) {
        window.location.href = user.role === "patient" ? "patient-portal.html" : "dashboard.html";
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
      showError("Please enter both your email address and password.");
      return;
    }

    const user = HMS.login(email, password);
    if (!user) {
      showError("Invalid email or password. Try one of the demo accounts below.");
      return;
    }

    window.location.href = user.role === "patient" ? "patient-portal.html" : "dashboard.html";
  });
})();
