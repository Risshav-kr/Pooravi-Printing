/**
 * POORAVI PRINTING — Vanilla JavaScript Interactions
 * Pure ES6+ without external dependencies or frameworks.
 */

(function () {
  "use strict";

  const BUSINESS_WHATSAPP_NUMBER = "916202404595";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mark document as JS-enhanced for progressive reveal transitions
  document.documentElement.classList.add("js-ready");

  document.addEventListener("DOMContentLoaded", function () {
    initActiveNavigation();
    initMobileDrawer();
    initScrollEffects();
    initRevealAnimations();
    initServicesCategorySpy();
    initContactForm();
  });

  /**
   * 1. Highlight active navigation link based on current page path
   */
  function initActiveNavigation() {
    const rawPath = window.location.pathname;
    let currentFile = rawPath.split("/").pop() || "index.html";
    if (!currentFile.includes(".")) {
      currentFile = "index.html";
    }

    const navLinks = document.querySelectorAll("[data-nav-link]");
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href") || "";
      const targetFile = href.split("#")[0] || "index.html";

      if (targetFile === currentFile) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      }
    });
  }

  /**
   * 2. Responsive Mobile Hamburger Drawer
   */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const header = document.getElementById("site-header");

    if (!toggleBtn || !drawer) return;

    function setDrawerState(isOpen) {
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      drawer.classList.toggle("is-open", isOpen);
      drawer.setAttribute("aria-hidden", String(!isOpen));
    }

    setDrawerState(false);

    toggleBtn.addEventListener("click", function () {
      const currentlyOpen = toggleBtn.getAttribute("aria-expanded") === "true";
      setDrawerState(!currentlyOpen);
    });

    // Close when selecting any link inside drawer
    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerState(false);
      });
    });

    // Close on Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerState(false);
        toggleBtn.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener("click", function (event) {
      if (drawer.classList.contains("is-open") && header && !header.contains(event.target)) {
        setDrawerState(false);
      }
    });

    // Close automatically when switching to desktop viewport
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 960 && drawer.classList.contains("is-open")) {
        setDrawerState(false);
      }
    });
  }

  /**
   * 3. Sticky Header Shadow & Back-to-Top Button
   */
  function initScrollEffects() {
    const header = document.getElementById("site-header");
    const backToTopBtn = document.getElementById("back-to-top");

    function updateOnScroll() {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) {
        header.classList.toggle("is-scrolled", y > 12);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle("is-visible", y > 360);
      }
    }

    updateOnScroll();
    window.addEventListener("scroll", updateOnScroll, { passive: true });

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    }
  }

  /**
   * 4. Subtle Scroll Reveal Animations (respecting reduced-motion)
   */
  function initRevealAnimations() {
    const revealEls = document.querySelectorAll("[data-reveal]");
    if (!revealEls.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      return;
    }

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const pendingEls = [];

    revealEls.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.94) {
        el.classList.add("will-reveal");
        pendingEls.push(el);
      }
    });

    if (!pendingEls.length) return;

    function revealVisibleOrAbove() {
      const currentVh = window.innerHeight || document.documentElement.clientHeight;
      pendingEls.forEach(function (el) {
        if (!el.classList.contains("is-revealed")) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= currentVh + 20) {
            el.classList.add("is-revealed");
          }
        }
      });
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -16px 0px"
      }
    );

    pendingEls.forEach(function (el) {
      observer.observe(el);
    });

    window.addEventListener("hashchange", revealVisibleOrAbove);
  }

  /**
   * 5. Services Page Sticky Category Jump Spy
   */
  function initServicesCategorySpy() {
    const categoryLinks = document.querySelectorAll(".category-pill[href^='#']");
    const sections = document.querySelectorAll(".service-category-section[id]");

    if (!categoryLinks.length || !sections.length) return;

    function setActivePill(id) {
      categoryLinks.forEach(function (pill) {
        const matches = pill.getAttribute("href") === "#" + id;
        pill.classList.toggle("is-active", matches);
      });
    }

    if ("IntersectionObserver" in window) {
      const sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActivePill(entry.target.id);
            }
          });
        },
        {
          rootMargin: "-150px 0px -60% 0px",
          threshold: 0.05
        }
      );

      sections.forEach(function (section) {
        sectionObserver.observe(section);
      });
    }
  }

  /**
   * 6. Contact Form Validation & WhatsApp Enquiry Builder
   */
  function initContactForm() {
    const form = document.getElementById("enquiry-form");
    if (!form) return;

    const fullNameInput = document.getElementById("full-name");
    const phoneInput = document.getElementById("phone-number");
    const emailInput = document.getElementById("email-address");
    const serviceSelect = document.getElementById("service-required");
    const messageInput = document.getElementById("enquiry-message");
    const statusBox = document.getElementById("form-status");

    // Preselect service when linked from Services/Home CTA (?service=...)
    const urlParams = new URLSearchParams(window.location.search);
    const requestedService = urlParams.get("service");
    if (requestedService && serviceSelect) {
      const options = Array.from(serviceSelect.options);
      const match = options.find(function (opt) {
        return opt.value.toLowerCase() === requestedService.trim().toLowerCase();
      });
      if (match) {
        serviceSelect.value = match.value;
      }
    }

    function setFieldError(input, errorId, message) {
      const errorEl = document.getElementById(errorId);
      if (!input || !errorEl) return;

      if (message) {
        input.setAttribute("aria-invalid", "true");
        errorEl.textContent = message;
      } else {
        input.removeAttribute("aria-invalid");
        errorEl.textContent = "";
      }
    }

    function normalizeIndianPhone(raw) {
      const digits = raw.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) {
        return digits.slice(2);
      }
      if (digits.length === 11 && digits.startsWith("0")) {
        return digits.slice(1);
      }
      return digits;
    }

    function validateField(field) {
      if (field === fullNameInput) {
        const val = fullNameInput.value.trim();
        if (!val) {
          setFieldError(fullNameInput, "error-full-name", "Please enter your full name.");
          return false;
        }
        if (val.length < 2 || /^\d+$/.test(val)) {
          setFieldError(fullNameInput, "error-full-name", "Please enter a valid name (at least 2 characters).");
          return false;
        }
        setFieldError(fullNameInput, "error-full-name", "");
        return true;
      }

      if (field === phoneInput) {
        const raw = phoneInput.value.trim();
        const normalized = normalizeIndianPhone(raw);
        if (!raw) {
          setFieldError(phoneInput, "error-phone-number", "Please enter your phone number.");
          return false;
        }
        if (!/^[6-9]\d{9}$/.test(normalized)) {
          setFieldError(
            phoneInput,
            "error-phone-number",
            "Please enter a valid 10-digit Indian mobile number."
          );
          return false;
        }
        setFieldError(phoneInput, "error-phone-number", "");
        return true;
      }

      if (field === emailInput) {
        const val = emailInput.value.trim();
        if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
          setFieldError(
            emailInput,
            "error-email-address",
            "Please enter a valid email address or leave it blank."
          );
          return false;
        }
        setFieldError(emailInput, "error-email-address", "");
        return true;
      }

      if (field === serviceSelect) {
        if (!serviceSelect.value) {
          setFieldError(serviceSelect, "error-service-required", "Please select the service you need.");
          return false;
        }
        setFieldError(serviceSelect, "error-service-required", "");
        return true;
      }

      if (field === messageInput) {
        const val = messageInput.value.trim();
        if (!val) {
          setFieldError(messageInput, "error-enquiry-message", "Please describe your requirement.");
          return false;
        }
        if (val.length < 8) {
          setFieldError(
            messageInput,
            "error-enquiry-message",
            "Please share a few more details (at least 8 characters)."
          );
          return false;
        }
        setFieldError(messageInput, "error-enquiry-message", "");
        return true;
      }

      return true;
    }

    // Live clear/revalidate on input & blur
    [fullNameInput, phoneInput, emailInput, serviceSelect, messageInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener("blur", function () {
        validateField(field);
      });
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
      field.addEventListener("change", function () {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const fields = [fullNameInput, phoneInput, emailInput, serviceSelect, messageInput];
      let firstInvalid = null;

      fields.forEach(function (field) {
        const valid = validateField(field);
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        statusBox.className = "form-status is-error";
        statusBox.innerHTML =
          "<strong>Please complete the highlighted fields before continuing.</strong> Required details are needed so we can prepare your WhatsApp enquiry accurately.";
        firstInvalid.focus();
        return;
      }

      const fullName = fullNameInput.value.trim();
      const normalizedPhone = normalizeIndianPhone(phoneInput.value.trim());
      const email = emailInput.value.trim();
      const service = serviceSelect.value;
      const message = messageInput.value.trim();

      const lines = [
        "Hello Pooravi Printing, I would like to enquire about your services.",
        "",
        "Name: " + fullName,
        "Phone: " + normalizedPhone
      ];
      if (email) {
        lines.push("Email: " + email);
      }
      lines.push("Service Required: " + service);
      lines.push("Details: " + message);

      const formattedText = lines.join("\n");
      const whatsappUrl =
        "https://wa.me/" +
        BUSINESS_WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(formattedText);

      // Build honest frontend-only confirmation & direct WhatsApp launch controls
      statusBox.className = "form-status is-success";
      statusBox.textContent = "";

      const heading = document.createElement("strong");
      heading.textContent = "Your WhatsApp enquiry message is ready.";
      statusBox.appendChild(heading);

      const note = document.createElement("p");
      note.style.marginTop = "0.35rem";
      note.style.marginBottom = "0.65rem";
      note.style.fontSize = "0.875rem";
      note.textContent =
        "Note: This static website does not store form data on a server. Clicking the button below opens WhatsApp directly with your pre-filled message.";
      statusBox.appendChild(note);

      const preview = document.createElement("div");
      preview.className = "whatsapp-preview-box";
      preview.textContent = formattedText;
      statusBox.appendChild(preview);

      const actions = document.createElement("div");
      actions.className = "btn-group";
      actions.style.marginTop = "0.85rem";

      const openBtn = document.createElement("a");
      openBtn.href = whatsappUrl;
      openBtn.target = "_blank";
      openBtn.rel = "noopener noreferrer";
      openBtn.className = "btn btn--whatsapp btn--sm";
      openBtn.textContent = "Open WhatsApp Chat";
      actions.appendChild(openBtn);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn--outline btn--sm";
      copyBtn.textContent = "Copy Message";
      copyBtn.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(formattedText).then(function () {
            copyBtn.textContent = "Copied!";
            setTimeout(function () {
              copyBtn.textContent = "Copy Message";
            }, 2200);
          });
        } else {
          const tempArea = document.createElement("textarea");
          tempArea.value = formattedText;
          document.body.appendChild(tempArea);
          tempArea.select();
          document.execCommand("copy");
          document.body.removeChild(tempArea);
          copyBtn.textContent = "Copied!";
        }
      });
      actions.appendChild(copyBtn);

      statusBox.appendChild(actions);

      // Open WhatsApp chat cleanly in a new tab on user submit
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }
})();
