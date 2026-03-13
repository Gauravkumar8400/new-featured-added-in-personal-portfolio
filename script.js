// Smooth scroll for nav links
function setupSmoothScroll(selector) {
  document.querySelectorAll(selector).forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        e.preventDefault();
        const el = document.querySelector(href);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
      // Close mobile menu after navigation
      const nav = document.querySelector(".nav");
      if (nav) {
        nav.classList.remove("active");
      }
    });
  });
}

setupSmoothScroll(".nav__link");
// also handle any other internal anchor buttons
setupSmoothScroll("[data-scroll-to]");
// Handle back to top button
setupSmoothScroll(".btn--outline[href='#top']");

// Reliable back-to-top handler (works with scroll-snap layouts too)
const backToTopBtn = document.getElementById("back-to-top-btn");
if (backToTopBtn) {
  backToTopBtn.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Mobile menu toggle
const menuToggle = document.getElementById("menu-toggle");
const nav = document.querySelector(".nav");
if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    nav.classList.toggle("active");
    const expanded = nav.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  });

  // Close menu when a link is clicked
  document.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
      nav.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Theme toggle (dark / light)
const themeBtn = document.getElementById("toggle-theme-btn");
if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    const mode = document.body.classList.contains("light") ? "Light" : "Dark";
    themeBtn.textContent = `${mode} Mode`;
  });
}

// Live time + visit count + session duration (live updates on page)
const liveTimeEl = document.getElementById("live-time");
const visitCountEl = document.getElementById("visit-count");
const sessionDurationEl = document.getElementById("session-duration");
const liveStatusEl = document.getElementById("live-status");

// Visit count using localStorage
const visitKey = "gaurav-portfolio-visit-count";
let visits = Number(localStorage.getItem(visitKey) || "0") + 1;
localStorage.setItem(visitKey, String(visits));

if (visitCountEl) {
  visitCountEl.textContent = String(visits);
}

// Update current time every second
function updateLiveTime() {
  if (!liveTimeEl) return;
  const now = new Date();
  const timeStr = now.toLocaleTimeString(undefined, {
    hour12: false,
  });
  liveTimeEl.textContent = timeStr;
}
setInterval(updateLiveTime, 1000);
updateLiveTime();

// Session duration timer
const sessionStart = Date.now();
function updateSessionDuration() {
  if (!sessionDurationEl) return;
  const diff = Date.now() - sessionStart;
  const totalSeconds = Math.floor(diff / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  sessionDurationEl.textContent = `${minutes}:${seconds}`;
}
setInterval(updateSessionDuration, 1000);
updateSessionDuration();

// Online status indicator
function updateOnlineStatus() {
  if (!liveStatusEl) return;
  if (navigator.onLine) {
    liveStatusEl.textContent = "Online";
    liveStatusEl.style.backgroundColor = "rgba(34,197,94,0.12)";
    liveStatusEl.style.borderColor = "rgba(34,197,94,0.3)";
    liveStatusEl.style.color = "#4ade80";
  } else {
    liveStatusEl.textContent = "Offline";
    liveStatusEl.style.backgroundColor = "rgba(239,68,68,0.12)";
    liveStatusEl.style.borderColor = "rgba(239,68,68,0.3)";
    liveStatusEl.style.color = "#fca5a5";
  }
}
window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);
updateOnlineStatus();


// Typed text effect (trending roles)
const typedEl = document.getElementById("typed-text");
if (typedEl) {
  const roles = [
    "Frontend Developer",
    "UI / UX Designer",
    "React Developer",
    "Web Animation Lover",
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    const current = roles[roleIndex];

    if (!deleting) {
      // typing
      typedEl.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(typeLoop, 1600);
        return;
      }
    } else {
      // deleting
      typedEl.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    const speed = deleting ? 50 : 90;
    setTimeout(typeLoop, speed);
  }

  typeLoop();
}

// Reveal on scroll
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("reveal--visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.2,
  }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Animate skill bars when visible
const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const percent = bar.getAttribute("data-skill-percent") || "0";
        bar.style.width = percent + "%";
        skillObserver.unobserve(bar);
      }
    });
  },
  {
    threshold: 0.4,
  }
);

document.querySelectorAll(".skill-bar__fill").forEach((el) => {
  skillObserver.observe(el);
});

// Contact form handler (endpoint + mailto fallback)
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
if (contactForm && formStatus) {
  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const defaultSubmitText = submitBtn?.textContent || "Send Message";

  const setStatus = (message, variant) => {
    formStatus.textContent = message;
    formStatus.className = variant
      ? `form-status form-status--${variant}`
      : "form-status";
  };

  const setSubmitting = (isSubmitting) => {
    if (!submitBtn) return;
    submitBtn.disabled = isSubmitting;
    submitBtn.textContent = isSubmitting ? "Sending..." : defaultSubmitText;
  };

  contactForm.addEventListener("submit", async (e) => {
    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const projectType = String(formData.get("project") || "").trim();
    const budget = String(formData.get("budget") || "").trim();
    const timeline = String(formData.get("timeline") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !projectType || !budget || !timeline || !message) {
      e.preventDefault();
      setStatus("Please fill in all required fields.", "error");
      return;
    }

    // Read owner email from visible contact link so it stays configurable in HTML.
    const ownerEmailLink = document.querySelector('a[href^="mailto:"]');
    const ownerEmail =
      ownerEmailLink?.getAttribute("href")?.replace("mailto:", "").trim() ||
      "gaurav@example.com";

    const subject = `New Hire Request from ${name}`;

    const endpoint = String(contactForm.dataset.endpoint || "").trim();
    const action = String(contactForm.getAttribute("action") || "").trim();
    const hasNativeAction =
      !endpoint && action && !action.toLowerCase().startsWith("mailto:");

    // If a form endpoint is configured, send it silently via fetch (recommended).
    if (endpoint) {
      e.preventDefault();
      try {
        setSubmitting(true);
        setStatus("Sending your message...", "");

        formData.set("_subject", subject);
        formData.set("_replyto", email);

        const response = await fetch(endpoint, {
          method: "POST",
          body: formData,
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          let errorMessage =
            "Couldn't send right now. Please try again or email me directly.";
          try {
            const data = await response.json();
            if (data?.errors?.length) {
              errorMessage = data.errors
                .map((err) => err?.message)
                .filter(Boolean)
                .join(", ");
            }
          } catch (_) {
            // ignore parse errors
          }
          setStatus(errorMessage, "error");
          return;
        }

        contactForm.reset();
        setStatus("Thanks! Your message has been sent.", "success");
        return;
      } catch (_) {
        setStatus(
          "Network error. Please try again or email me directly.",
          "error"
        );
        return;
      } finally {
        setSubmitting(false);
      }
    }

    if (hasNativeAction) {
      setSubmitting(true);
      setStatus("Sending your message...", "");
      return;
    }

    e.preventDefault();
    const bodyLines = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Contact Number: ${phone || "Not provided"}`,
      `Project Type: ${projectType || "Not specified"}`,
      `Budget: ${budget}`,
      `Timeline: ${timeline}`,
      "",
      "Requirement:",
      message,
    ];
    const mailtoUrl = `mailto:${encodeURIComponent(ownerEmail)}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    setStatus(
      "Opening your email app... please send the draft to complete inquiry.",
      "success"
    );

    window.location.href = mailtoUrl;
  });
}

// Dynamic year in footer
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Show More / Show Less toggle for skills
const skillsToggleBtn = document.getElementById("skills-toggle-btn");
if (skillsToggleBtn) {
  let skillsExpanded = false;

  skillsToggleBtn.addEventListener("click", () => {
    skillsExpanded = !skillsExpanded;
    const hiddenSkills = document.querySelectorAll(".skill-card--hidden");

    hiddenSkills.forEach((card) => {
      if (skillsExpanded) {
        card.classList.add("show");
      } else {
        card.classList.remove("show");
      }
    });

    skillsToggleBtn.textContent = skillsExpanded ? "Show Less Skills" : "Show More Skills";
  });
}

// Show More / Show Less toggle for achievements
const toggleBtn = document.getElementById("achievements-toggle-btn");
if (toggleBtn) {
  let isExpanded = false;

  toggleBtn.addEventListener("click", () => {
    isExpanded = !isExpanded;
    const hiddenCards = document.querySelectorAll(".achievement-card--hidden");

    hiddenCards.forEach((card) => {
      if (isExpanded) {
        card.classList.add("show");
      } else {
        card.classList.remove("show");
      }
    });

    toggleBtn.textContent = isExpanded ? "Show Less" : "Show More";
  });
}

// Projects carousel (horizontal slider + random preview)
function setupProjectsCarousel() {
  const slider = document.getElementById("projects-carousel");
  if (!slider) return;

  const cards = Array.from(slider.querySelectorAll(".project-card"));
  if (cards.length === 0) return;

  const prevBtn = document.querySelector("[data-projects-prev]");
  const nextBtn = document.querySelector("[data-projects-next]");

  const prefersReducedMotion =
    !!window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  const randomizePreview = (card) => {
    const preview = card.querySelector(".project-card__preview");
    if (!preview) return;

    const h1 = randomInt(200, 320);
    const h2 = (h1 + randomInt(25, 120)) % 360;
    const h3 = (h1 + randomInt(140, 220)) % 360;

    preview.style.setProperty("--pv-h1", String(h1));
    preview.style.setProperty("--pv-h2", String(h2));
    preview.style.setProperty("--pv-h3", String(h3));

    preview.style.setProperty("--pv-x1", `${randomInt(18, 32)}%`);
    preview.style.setProperty("--pv-y1", `${randomInt(20, 36)}%`);
    preview.style.setProperty("--pv-x2", `${randomInt(68, 86)}%`);
    preview.style.setProperty("--pv-y2", `${randomInt(16, 30)}%`);
    preview.style.setProperty("--pv-x3", `${randomInt(40, 66)}%`);
    preview.style.setProperty("--pv-y3", `${randomInt(62, 88)}%`);
  };

  cards.forEach((card) => randomizePreview(card));

  let activeIndex = cards.findIndex((c) => c.classList.contains("is-active"));
  if (activeIndex < 0) activeIndex = 0;

  const visibleRange = 2;

  const wrapIndex = (i) => {
    const n = cards.length;
    return ((i % n) + n) % n;
  };

  const getOffset = (index) => {
    const n = cards.length;
    let offset = index - activeIndex;
    const half = n / 2;
    if (offset > half) offset -= n;
    if (offset < -half) offset += n;
    return offset;
  };

  let resizeObserver = null;

  const updateHeight = () => {
    const activeCard = cards[activeIndex];
    if (!activeCard) return;

    const rect = activeCard.getBoundingClientRect();
    // Add a little breathing room so the 3D edges don't feel cramped.
    const height = Math.ceil(rect.height + 24);
    slider.style.setProperty("--projects-slider-h", `${height}px`);
  };

  const observeActive = () => {
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => updateHeight());
      const activeCard = cards[activeIndex];
      if (activeCard) resizeObserver.observe(activeCard);
    }
  };

  const render = () => {
    cards.forEach((card, index) => {
      const offset = getOffset(index);
      const abs = Math.abs(offset);

      card.style.setProperty("--offset", String(offset));
      card.style.setProperty("--abs-offset", String(abs));
      card.classList.toggle("is-active", index === activeIndex);
      card.classList.toggle("is-offstage", abs > visibleRange);

      // Higher stacking for cards closer to the center.
      card.style.zIndex = String(100 - abs);
    });

    window.requestAnimationFrame(() => {
      updateHeight();
      observeActive();
    });
  };

  const setActive = (index, { refreshPreview = true } = {}) => {
    const next = wrapIndex(index);
    if (next === activeIndex) return;

    activeIndex = next;
    if (refreshPreview) {
      randomizePreview(cards[activeIndex]);
    }

    render();
  };

  const setButtonsState = () => {
    const disabled = cards.length <= 1;
    if (prevBtn) prevBtn.disabled = disabled;
    if (nextBtn) nextBtn.disabled = disabled;
  };

  // Init
  randomizePreview(cards[activeIndex]);
  setButtonsState();
  render();

  const autoDelayMs = 3400;
  const userHoldMs = 8000;

  let hoverPaused = false;
  let focusPaused = false;
  let viewPaused = false;
  let holdUntil = 0;
  let inView = true;
  let autoTimerId = 0;

  const isAutoPaused = () => {
    const now = Date.now();
    return hoverPaused || focusPaused || viewPaused || !inView || now < holdUntil;
  };

  const holdAuto = () => {
    holdUntil = Date.now() + userHoldMs;
  };

  const navigate = (delta) => {
    holdAuto();
    setActive(activeIndex + delta);
  };

  prevBtn?.addEventListener("click", () => navigate(-1));
  nextBtn?.addEventListener("click", () => navigate(1));

  slider.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      navigate(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      navigate(1);
    }
  });

  cards.forEach((card, index) => {
    card.addEventListener("click", (e) => {
      // Don't hijack clicks on interactive elements inside the card.
      if (e.target && e.target.closest) {
        if (e.target.closest("a,button,input,textarea,select,label")) return;
      }
      if (index === activeIndex) return;
      holdAuto();
      setActive(index);
    });
  });

  window.addEventListener(
    "resize",
    () => {
      updateHeight();
    },
    { passive: true }
  );

  // Pause autoplay while the user is interacting or the slider isn't visible.
  slider.addEventListener(
    "pointerenter",
    () => {
      hoverPaused = true;
    },
    { passive: true }
  );

  slider.addEventListener(
    "pointerleave",
    () => {
      hoverPaused = false;
    },
    { passive: true }
  );

  slider.addEventListener(
    "focusin",
    () => {
      focusPaused = true;
    },
    { passive: true }
  );

  slider.addEventListener(
    "focusout",
    () => {
      focusPaused = false;
    },
    { passive: true }
  );

  document.addEventListener(
    "visibilitychange",
    () => {
      viewPaused = document.hidden;
    },
    { passive: true }
  );

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = !!entry && entry.isIntersecting && entry.intersectionRatio >= 0.25;
      },
      { threshold: [0, 0.25, 0.5, 1] }
    );
    io.observe(slider);
  }

  // Autoplay
  const canAutoPlay = !prefersReducedMotion && cards.length > 1;
  if (canAutoPlay) {
    autoTimerId = window.setInterval(() => {
      if (isAutoPaused()) return;
      setActive(activeIndex + 1);
    }, autoDelayMs);
  }
}

setupProjectsCarousel();
