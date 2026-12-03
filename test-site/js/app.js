/**
 * CampusConnect Event Registration Script
 * Includes intentional usability quirks for synthetic user agent evaluation:
 * - Form validation requires specific non-obvious formats
 * - Unclear submit state & modal confirmation
 */

document.addEventListener("DOMContentLoaded", () => {
  const regForm = document.getElementById("eventRegistrationForm");
  const formFeedback = document.getElementById("formFeedback");

  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("studentName");
      const emailInput = document.getElementById("studentEmail");
      const phoneInput = document.getElementById("studentPhone");
      const collegeInput = document.getElementById("studentCollege");
      const sessionSelect = document.getElementById("sessionTrack");

      let hasError = false;
      let errorMsg = "";

      // Usability quirk: Strict unannounced validation on name (requires first and last)
      const nameVal = nameInput ? nameInput.value.trim() : "";
      if (!nameVal || !nameVal.includes(" ")) {
        hasError = true;
        errorMsg = "Please enter both your full first and last name separated by a space.";
        if (nameInput) nameInput.classList.add("has-error");
      } else {
        if (nameInput) nameInput.classList.remove("has-error");
      }

      // Email validation
      const emailVal = emailInput ? emailInput.value.trim() : "";
      if (!emailVal || !emailVal.includes("@") || !emailVal.endsWith(".edu") && !emailVal.endsWith(".ac.in") && !emailVal.endsWith(".org") && !emailVal.endsWith(".com")) {
        if (!hasError) {
          hasError = true;
          errorMsg = "Please provide an authorized college or personal email address.";
        }
        if (emailInput) emailInput.classList.add("has-error");
      } else {
        if (emailInput) emailInput.classList.remove("has-error");
      }

      // Phone validation (expects 10 digits without dashes)
      const phoneVal = phoneInput ? phoneInput.value.trim().replace(/\D/g, "") : "";
      if (phoneVal.length < 10) {
        if (!hasError) {
          hasError = true;
          errorMsg = "Contact phone number must contain at least 10 digits.";
        }
        if (phoneInput) phoneInput.classList.add("has-error");
      } else {
        if (phoneInput) phoneInput.classList.remove("has-error");
      }

      // Usability quirk: session dropdown may be empty or unselected
      if (sessionSelect && (sessionSelect.value === "" || sessionSelect.options.length === 0)) {
        if (!hasError) {
          hasError = true;
          errorMsg = "Please select a valid session track from the dropdown.";
        }
        sessionSelect.classList.add("has-error");
      } else if (sessionSelect) {
        sessionSelect.classList.remove("has-error");
      }

      if (hasError) {
        if (formFeedback) {
          formFeedback.textContent = errorMsg;
          formFeedback.style.display = "block";
        }
        return;
      }

      // Clear any errors
      if (formFeedback) {
        formFeedback.style.display = "none";
      }

      // Store registration data in sessionStorage to display on confirmation page
      const ticketId = "CC-" + Math.floor(100000 + Math.random() * 900000);
      const regData = {
        ticketId: ticketId,
        name: nameVal,
        email: emailVal,
        phone: phoneVal,
        college: collegeInput ? collegeInput.value.trim() : "Campus University",
        event: "AI Innovation Summit 2026",
        date: "December 15, 2026",
        venue: "Turing Auditorium, Science Block",
        timestamp: new Date().toLocaleDateString()
      };

      try {
        sessionStorage.setItem("campusconnect_reg", JSON.stringify(regData));
      } catch (err) {
        console.error("Storage error:", err);
      }

      // Redirect to confirmation page
      window.location.href = "confirmation.html";
    });
  }

  // Populate confirmation page if on confirmation.html
  const confName = document.getElementById("confName");
  if (confName) {
    try {
      const saved = sessionStorage.getItem("campusconnect_reg");
      if (saved) {
        const data = JSON.parse(saved);
        if (document.getElementById("confTicketId")) document.getElementById("confTicketId").textContent = data.ticketId;
        if (confName) confName.textContent = data.name;
        if (document.getElementById("confEmail")) document.getElementById("confEmail").textContent = data.email;
        if (document.getElementById("confPhone")) document.getElementById("confPhone").textContent = data.phone;
        if (document.getElementById("confCollege")) document.getElementById("confCollege").textContent = data.college;
        if (document.getElementById("confEvent")) document.getElementById("confEvent").textContent = data.event;
        if (document.getElementById("confDate")) document.getElementById("confDate").textContent = data.date;
        if (document.getElementById("confVenue")) document.getElementById("confVenue").textContent = data.venue;
      }
    } catch (err) {
      console.warn("Could not load registration data", err);
    }
  }
});
