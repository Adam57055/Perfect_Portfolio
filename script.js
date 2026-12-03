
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


  // SCROLL REVEAL

  const revealElements = document.querySelectorAll(
    ".project-card, .skill-card, .section-heading, " +
    ".about-grid, .education-card, .contact-inner, " +
    ".design-callout"
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  if (
    "IntersectionObserver" in window &&
    !reducedMotion.matches
  ) {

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
