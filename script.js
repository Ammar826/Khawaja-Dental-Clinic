
document.addEventListener("DOMContentLoaded", function () {
  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const backToTop = document.getElementById("backToTop");
  const appointmentForm = document.getElementById("appointmentForm");
  const dateInput = document.getElementById("appointmentDate");
  const currentYear = document.getElementById("currentYear");

  // Current year in footer
  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }

  // Mobile navigation
  function closeMenu() {
    if (!nav || !menuToggle) return;

    nav.classList.remove("open");
    menuToggle.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      const isOpen = nav.classList.toggle("open");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close menu" : "Open menu"
      );
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (event) {
      const clickedMenu = nav.contains(event.target);
      const clickedButton = menuToggle.contains(event.target);

      if (!clickedMenu && !clickedButton) {
        closeMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 760) {
        closeMenu();
      }
    });
  }

  // Header and back-to-top scroll effects
  function handleScroll() {
    const position = window.scrollY;

    if (header) {
      header.classList.toggle("scrolled", position > 30);
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", position > 400);
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Back to top
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // Reveal animation
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("show");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    revealElements.forEach(function (element, index) {
      const delay = (index % 3) * 100;
      element.style.setProperty("--delay", delay + "ms");
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add("show");
    });
  }

  // Highlight navigation based on visible section
  const pageSections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              const target = link.getAttribute("href");
              link.classList.toggle(
                "active",
                target === "#" + entry.target.id
              );
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    pageSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  // Prevent selecting a past date
  if (dateInput) {
    const today = new Date();
    const localToday = new Date(
      today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.min = localToday;
  }

  // Appointment form -> WhatsApp
  if (appointmentForm) {
    appointmentForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("patientName").value.trim();
      const phone = document.getElementById("patientPhone").value.trim();
      const service = document.getElementById("serviceSelect").value;
      const date = document.getElementById("appointmentDate").value;
      const message = document.getElementById("patientMessage").value.trim();

      if (!name || !phone || !service) {
        alert("Please complete your name, phone number and service enquiry.");
        return;
      }

      const phoneDigits = phone.replace(/\D/g, "");

      if (phoneDigits.length < 7) {
        alert("Please enter a valid phone number.");
        return;
      }

      const clinicWhatsApp = "923161621030";

      const whatsappText = [
        "Assalam-o-Alaikum Khawaja Dental Clinic,",
        "",
        "I would like to enquire about an appointment.",
        "",
        "Name: " + name,
        "Phone: " + phone,
        "Service: " + service,
        "Preferred date: " + (date || "Not specified"),
        "Message: " + (message || "No additional message"),
        "",
        "Please let me know about availability. Thank you."
      ].join("\n");

      const whatsappURL =
        "https://wa.me/" +
        clinicWhatsApp +
        "?text=" +
        encodeURIComponent(whatsappText);

      window.open(whatsappURL, "_blank", "noopener,noreferrer");
    });
  }
});
