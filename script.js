
document.addEventListener("DOMContentLoaded", () => {

  // CURRENT YEAR
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }


  // MOBILE NAVIGATION
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuButton && navLinks) {

    menuButton.addEventListener("click", () => {

      const isOpen = navLinks.classList.toggle("active");

      menuButton.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      menuButton.textContent = isOpen ? "✕" : "☰";

    });

    navLinks.querySelectorAll("a").forEach(link => {

      link.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuButton.setAttribute(
          "aria-expanded",
          "false"
        );

        menuButton.textContent = "☰";

      });

    });

  }


  // SCROLL REVEAL ANIMATIONS
  const revealElements = document.querySelectorAll(
    ".project-card, .skill-card, .section-heading, " +
    ".about-grid, .education-card, .contact-inner, " +
    ".design-callout"
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if ("IntersectionObserver" in window && !reducedMotion.matches) {

    revealElements.forEach(element => {
      element.classList.add("reveal");
    });

    const observer = new IntersectionObserver(
      (entries, observer) => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            observer.unobserve(entry.target);

          }

        });

      },
      {
        threshold: 0.1
      }
    );

    revealElements.forEach(element => {
      observer.observe(element);
    });

  }


  // PROJECT CARD HOVER EFFECT
  const projectCards = document.querySelectorAll(
    ".project-card"
  );

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  );

  if (finePointer.matches && !reducedMotion.matches) {

    projectCards.forEach(card => {

      card.addEventListener("mousemove", event => {

        const rect = card.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (centerY - y) / 100;
        const rotateY = (x - centerX) / 100;

        card.style.transform =
          `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

      });

      card.addEventListener("mouseleave", () => {

        card.style.transform =
          "perspective(1200px) rotateX(0deg) rotateY(0deg)";

      });

    });

  }


  // ACTIVE NAVIGATION LINKS
  const sections = document.querySelectorAll(
    "main section[id]"
  );

  const navigationLinks = document.querySelectorAll(
    ".nav-links a[href^='#']"
  );

  if ("IntersectionObserver" in window) {

    const sectionObserver = new IntersectionObserver(
      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            navigationLinks.forEach(link => {

              link.classList.remove("active-link");

              if (
                link.getAttribute("href") ===
                "#" + entry.target.id
              ) {
                link.classList.add("active-link");
              }

            });

          }

        });

      },
      {
        rootMargin: "-25% 0px -65% 0px"
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });

  }


  // SCROLL PROGRESS INDICATOR
  const progressBar = document.createElement("div");

  progressBar.className = "scroll-progress";

  document.body.appendChild(progressBar);

  let scrollScheduled = false;

  window.addEventListener("scroll", () => {

    if (scrollScheduled) return;

    scrollScheduled = true;

    requestAnimationFrame(() => {

      const scrollHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

      const progress = scrollHeight > 0
        ? window.scrollY / scrollHeight
        : 0;

      progressBar.style.transform =
        `scaleX(${Math.min(1, Math.max(0, progress))})`;

      scrollScheduled = false;

    });

  }, { passive: true });


  // EMAIL COPY ENHANCEMENT
  const emailLink = document.querySelector(".email-link");

  if (
    emailLink &&
    navigator.clipboard &&
    window.isSecureContext
  ) {

    emailLink.addEventListener("click", async event => {

      if (event.ctrlKey || event.metaKey) return;

      // The normal mailto link remains the default action.
      // Clipboard copying is available through the context menu.

    });

  }


  // CONSOLE MESSAGE
  console.log(
    "%cAdam Twam | Portfolio",
    "color: #818cff; font-size: 20px; font-weight: bold;"
  );

  console.log(
    "%cBuilding ideas into experiences.",
    "color: #9aa7bd; font-size: 12px;"
  );

});
