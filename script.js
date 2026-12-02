/* JavaScript — script.js */
(() => {
    "use strict";
  
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionButton = document.querySelector(".motion-toggle");
    const typingTarget = document.querySelector(".typewriter");
  
    let userPaused = false;
    let typingTimer;
    let phraseIndex = 0;
    let characterIndex = 0;
    let deleting = false;
  
    const phrases = [
      "for the web.",
      "to solve problems.",
      "to keep learning."
    ];
  
    const motionAllowed = () => !userPaused && !reducedMotion.matches;
  
    document.querySelector("#year").textContent = new Date().getFullYear();
  
    /* Responsive navigation, progressively enhanced. */
    const menuButton = document.querySelector(".menu-toggle");
    const menuLabel = document.querySelector(".menu-label");
    const navLinks = document.querySelector("#nav-links");
    const mobileLayout = window.matchMedia("(max-width: 760px)");
  
    function closeMenu(returnFocus = false) {
      const wasOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
      menuLabel.textContent = "Menu";
      if (returnFocus && wasOpen) menuButton.focus();
    }
  
    menuButton.hidden = false;
    root.classList.add("menu-ready");
  
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      navLinks.classList.toggle("is-open", open);
      menuLabel.textContent = open ? "Close" : "Menu";
    });
  
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        closeMenu();
  
        /* Move focus out of a mobile menu before it becomes hidden. */
        const section = document.querySelector(link.hash);
        if (section && mobileLayout.matches) {
          section.setAttribute("tabindex", "-1");
          section.focus({ preventScroll: true });
          section.addEventListener("blur", () => {
            section.removeAttribute("tabindex");
          }, { once: true });
        }
      });
    });
  
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu(true);
    });
  
    document.addEventListener("click", event => {
      if (!event.target.closest(".nav")) closeMenu();
    });
  
    mobileLayout.addEventListener("change", () => closeMenu());
  
    /* Scroll reveals: nothing is hidden unless an observer is available. */
    const revealElements = [...document.querySelectorAll(".reveal")];
  
    if ("IntersectionObserver" in window && motionAllowed()) {
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("is-pending");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08 });
  
      revealElements.forEach(element => {
        element.classList.add("is-pending");
        revealObserver.observe(element);
      });
    }
  
    /* Typewriter text has a separate, stable screen-reader description. */
    function typeNextCharacter() {
      if (!typingTarget || !motionAllowed() || document.hidden) return;
  
      const phrase = phrases[phraseIndex];
  
      if (!deleting) {
        characterIndex++;
        typingTarget.textContent = phrase.slice(0, characterIndex);
  
        if (characterIndex >= phrase.length) {
          deleting = true;
          typingTimer = window.setTimeout(typeNextCharacter, 2100);
          return;
        }
      } else {
        characterIndex--;
        typingTarget.textContent = phrase.slice(0, characterIndex);
  
        if (characterIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }
  
      typingTimer = window.setTimeout(
        typeNextCharacter,
        deleting ? 35 : characterIndex === 0 ? 350 : 85
      );
    }
  
    function restartTyping() {
      window.clearTimeout(typingTimer);
      if (!typingTarget) return;
  
      if (!motionAllowed()) {
        typingTarget.textContent = "for the web.";
        return;
      }
  
      if (document.hidden) return;
  
      phraseIndex = 0;
      characterIndex = phrases[0].length;
      deleting = true;
      typingTarget.textContent = phrases[0];
      typingTimer = window.setTimeout(typeNextCharacter, 2100);
    }
  
    /* Motion can be paused independently of operating-system preferences. */
    function updateMotion() {
      root.classList.toggle("motion-paused", userPaused);
      motionButton.setAttribute("aria-pressed", String(userPaused));
      motionButton.textContent = userPaused ? "Resume motion" : "Pause motion";
      motionButton.hidden = reducedMotion.matches;
  
      if (!motionAllowed()) {
        revealElements.forEach(element => element.classList.remove("is-pending"));
        document.querySelectorAll("[data-tilt]").forEach(card => {
          card.style.setProperty("--rx", "0deg");
          card.style.setProperty("--ry", "0deg");
        });
      }
  
      restartTyping();
    }
  
    motionButton.addEventListener("click", () => {
      userPaused = !userPaused;
      updateMotion();
    });
  
    reducedMotion.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", restartTyping);
    updateMotion();
  
    /* Mouse-position-based 3D tilt; disabled on touch and reduced motion. */
    document.querySelectorAll("[data-tilt]").forEach(card => {
      let tiltFrame = 0;
      let pointerX = 0;
      let pointerY = 0;
  
      card.addEventListener("pointermove", event => {
        if (!motionAllowed() || !finePointer.matches) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
  
        if (tiltFrame) return;
  
        tiltFrame = requestAnimationFrame(() => {
          tiltFrame = 0;
          if (!motionAllowed() || !finePointer.matches) return;
  
          const bounds = card.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (pointerX - bounds.left) / bounds.width));
          const y = Math.max(0, Math.min(1, (pointerY - bounds.top) / bounds.height));
  
          card.style.setProperty("--rx", `${(0.5 - y) * 5}deg`);
          card.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
        });
      });
  
      card.addEventListener("pointerleave", () => {
        cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  
    /* A subtle pointer glow without replacing the native cursor. */
    const glow = document.querySelector(".cursor-glow");
    let glowFrame = 0;
    let glowX = 0;
    let glowY = 0;
  
    document.addEventListener("pointermove", event => {
      if (!motionAllowed() || !finePointer.matches) return;
  
      glowX = event.clientX;
      glowY = event.clientY;
  
      if (glowFrame) return;
  
      glowFrame = requestAnimationFrame(() => {
        glowFrame = 0;
        if (!motionAllowed() || !finePointer.matches) return;
        glow.style.opacity = "1";
        glow.style.transform = `translate(${glowX}px, ${glowY}px)`;
      });
    }, { passive: true });
  
    document.documentElement.addEventListener("pointerleave", () => {
      cancelAnimationFrame(glowFrame);
      glowFrame = 0;
      glow.style.opacity = "0";
    });
  
    /* Reading progress and accurate active-section navigation. */
    const progress = document.querySelector(".reading-progress");
    const sectionLinks = [...navLinks.querySelectorAll('a[href^="#"]')];
    const sections = sectionLinks.map(link => document.querySelector(link.hash)).filter(Boolean);
    let scrollFrame = 0;
  
    function updateScrollState() {
      scrollFrame = 0;
      const scrollable = root.scrollHeight - window.innerHeight;
      const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progress.style.transform = `scaleX(${fraction})`;
  
      let currentId = "";
      const activationLine = window.innerHeight * 0.35;
  
      sections.forEach(section => {
        if (section.getBoundingClientRect().top <= activationLine) {
          currentId = section.id;
        }
      });
  
      sectionLinks.forEach(link => {
        if (link.hash === `#${currentId}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }
  
    function scheduleScrollUpdate() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
    }
  
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);
  );
    window.addEventListener("load", updateScrollState);
    updateScrollState();
  
    /* Clipboard feedback; the mail link remains the universal fallback. */
    const copyButton = document.querySelector(".copy-email");
    const copyStatus = document.querySelector(".copy-status");
  
    if (navigator.clipboard && window.isSecureContext) {
      copyButton.hidden = false;
  
      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText("atwam9@gmail.com");
          copyStatus.textContent = "Email copied. Let’s build something.";
        } catch {
          copyStatus.textContent = "Couldn’t copy. Select the email address above, or click it to email me.";
        }
      });
    }
  })();
  ``````html
  <!-- HTML — index.html -->
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#050909">
    <meta name="description" content="Adam Twam — student developer exploring software, AI, and ideas that make a difference.">
    <title>Adam Twam — Student Developer</title>
  
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
    <script src="script.js" defer></script>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="reading-progress" aria-hidden="true"></div>
    <div class="cursor-glow" aria-hidden="true"></div>
  
    <header class="site-header">
      <nav class="nav container" aria-label="Main navigation">
        <a class="logo" href="#home" aria-label="Adam Twam, home">
          <span aria-hidden="true">&lt;</span>AT<span aria-hidden="true">/&gt;</span>
        </a>
  
        <button class="menu-toggle" aria-expanded="false" aria-controls="nav-links" hidden>
          <span class="menu-label">Menu</span>
          <span aria-hidden="true">＋</span>
        </button>
  
        <div class="nav-links" id="nav-links">
          <a href="#projects"><span>01.</span> Projects</a>
          <a href="#about"><span>02.</span> About</a>
          <a href="#skills"><span>03.</span> Skills</a>
          <a href="#education"><span>04.</span> Education</a>
          <a class="nav-contact" href="#contact">Let’s talk <span aria-hidden="true">↗</span></a>
        </div>
      </nav>
    </header>
  
    <main id="main">
      <section class="hero container" id="home" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow reveal">
            <span class="status-dot" aria-hidden="true"></span>
            STUDENT BY DAY. DEVELOPER BY CURIOSITY.
          </p>
  
          <h1 id="hero-title" class="reveal">
            Adam<span class="name-outline">Twam<span class="accent">.</span></span>
          </h1>
  
          <p class="hero-role reveal">
            I build <span class="typewriter" aria-hidden="true">for the web.</span>
            <span class="sr-only">for the web, to solve problems, and to keep learning.</span>
            <span class="caret" aria-hidden="true">▍</span>
          </p>
  
          <p class="hero-description reveal">
            A high school developer turning curiosity into software.
            Exploring Python, the web, and AI—one idea, one commit,
            one late-night breakthrough at a time.
          </p>
  
          <div class="hero-actions reveal">
            <a href="#projects" class="button button-primary">
              Explore my work <span aria-hidden="true">↗</span>
            </a>
            <a href="#contact" class="button button-secondary">
              Get in touch <span aria-hidden="true">→</span>
            </a>
          </div>
  
          <div class="hero-meta reveal">
            <span>PYTHON / WEB / AI</span>
            <span>ALWAYS LEARNING <span class="accent" aria-hidden="true">_</span></span>
          </div>
        </div>
  
        <div class="hero-visual reveal" aria-hidden="true">
          <div class="visual-grid"></div>
          <div class="orbit orbit-one"></div>
          <div class="orbit orbit-two"></div>
          <div class="orbital-label label-top">IDEA → BUILD → ITERATE</div>
  
          <div class="cube-stage">
            <div class="cube">
              <div class="cube-face front">&lt;/&gt;</div>
              <div class="cube-face back">{ }</div>
              <div class="cube-face right">AT</div>
              <div class="cube-face left">01</div>
              <div class="cube-face top">++</div>
              <div class="cube-face bottom">_</div>
            </div>
          </div>
  
          <div class="terminal">
            <div class="terminal-top">
              <span>● ● ●</span>
              <span>adam@portfolio: ~</span>
            </div>
            <p><span class="accent">$</span> whoami</p>
            <p>student. developer. builder.</p>
            <p><span class="accent">$</span> next_step <span class="terminal-cursor">_</span></p>
          </div>
  
          <div class="orbital-label label-bottom">STATUS: WORK IN PROGRESS ↗</div>
        </div>
  
        <a class="scroll-link" href="#projects">
          <span aria-hidden="true">↓</span> SCROLL TO EXPLORE
        </a>
      </section>
  
      <div class="tech-strip" aria-hidden="true">
        <div class="container strip-content">
          <span>THINK.</span><span>BUILD.</span><span>BREAK.</span>
          <span>LEARN.</span><span>REPEAT<span class="accent">_</span></span>
        </div>
      </div>
  
      <section class="section container" id="projects" aria-labelledby="projects-title">
        <div class="section-heading reveal">
          <div>
            <p class="eyebrow">01 / SELECTED WORK</p>
            <h2 id="projects-title">Ideas into <span class="accent">interfaces.</span></h2>
          </div>
          <p>A few things I’m building.</p>
        </div>
  
        <div class="project-grid">
          <article class="project-card reveal" data-tilt>
            <div class="project-art art-data" aria-hidden="true">
              <div class="data-window">
                <div><span class="muted">input.json</span><span class="accent">VALIDATE ↗</span></div>
                <p><span>01</span> {</p>
                <p><span>02</span> &nbsp; "name": <b>"Adam"</b>,</p>
                <p><span>03</span> &nbsp; "valid": <b>true</b></p>
                <p><span>04</span> }</p>
                <div class="validation-badge">✓ DATA VALIDATED</div>
              </div>
            </div>
            <div class="project-body">
              <div class="project-meta"><span>PROJECT / 01</span><span>BACKEND</span></div>
              <h3>Data Validation Model</h3>
              <p>A backend project focused on data validation.</p>
              <details>
                <summary>Project focus <span aria-hidden="true">＋</span></summary>
                <p>Exploring how to check incoming data and keep application inputs consistent.</p>
              </details>
              <!-- Add a real repository or live-project link here when available. -->
            </div>
          </article>
  
          <article class="project-card reveal" data-tilt>
            <div class="project-art art-ai" aria-hidden="true">
              <div class="ai-symbol">✳</div>
              <div class="ai-message"><span class="accent">↳</span> Ask. Explore. Discover.</div>
              <span class="floating-tag">RESEARCH × AI</span>
            </div>
            <div class="project-body">
              <div class="project-meta"><span>PROJECT / 02</span><span>AI</span></div>
              <h3>Research AI Assistant</h3>
              <p>An exploration of AI-assisted research.</p>
              <details>
                <summary>Project focus <span aria-hidden="true">＋</span></summary>
                <p>Exploring how AI can support asking questions and navigating information.</p>
              </details>
              <!-- Add a real repository or live-project link here when available. -->
            </div>
          </article>
        </div>
  
        <article class="startup-card reveal" data-tilt>
          <div class="startup-copy">
            <p class="eyebrow">STARTUP SPOTLIGHT / MASTERBALLER</p>
            <h3>Better training.<br><span class="accent">Bigger potential.</span></h3>
            <p>
              MasterBaller is designed to help soccer athletes reach their full
              potential with personalized feedback and training plans tailored
              to their skills.
            </p>
            <a class="text-link" href="mailto:atwam9@gmail.com?subject=Let%27s%20talk%20about%20MasterBaller">
              Ask me about MasterBaller <span aria-hidden="true">↗</span>
            </a>
            <!-- Add the real MasterBaller website and GitHub URLs here. -->
          </div>
          <div class="pitch" aria-hidden="true">
            <div class="pitch-center"></div>
            <span class="player player-one"></span>
            <span class="player player-two"></span>
            <span class="player player-three"></span>
            <span class="pitch-label">MASTERBALLER / TRAIN SMARTER</span>
          </div>
        </article>
      </section>
  
      <section class="section about-section" id="about" aria-labelledby="about-title">
        <div class="container about-grid">
          <div class="reveal">
            <p class="eyebrow">02 / THE PERSON BEHIND THE KEYBOARD</p>
            <h2 id="about-title">Still in school.<br>Already <span class="accent">building.</span></h2>
          </div>
          <div class="about-copy reveal">
            <p>
              I’m Adam, a student developer at Greenville Technical Charter
              High School. I’m interested in what happens when a good question
              meets something you can actually build.
            </p>
            <p>
              My projects span backend data validation, AI-assisted research,
              and personalized soccer training through MasterBaller.
              This portfolio is a snapshot of what I’m exploring—and where
              I’m headed next.
            </p>
            <div class="signature"><span class="accent">&gt;</span> curiosity is the starting point<span class="caret" aria-hidden="true">_</span></div>
          </div>
        </div>
      </section>
  
      <section class="section container" id="skills" aria-labelledby="skills-title">
        <div class="section-heading reveal">
          <div>
            <p class="eyebrow">03 / MY TOOLKIT</p>
            <h2 id="skills-title">Tools of the <span class="accent">trade.</span></h2>
          </div>
          <p>What I use to bring ideas to life.</p>
        </div>
  
        <div class="skills-grid">
          <article class="skill-card reveal">
            <span class="skill-icon" aria-hidden="true">{ }</span>
            <h3>Languages & web</h3>
            <p>The foundations I build with.</p>
            <ul class="tags" aria-label="Languages and web technologies">
              <li>Python</li><li>HTML</li><li>CSS</li>
            </ul>
          </article>
          <article class="skill-card reveal">
            <span class="skill-icon" aria-hidden="true">⌘</span>
            <h3>Version control</h3>
            <p>Track changes. Keep improving.</p>
            <ul class="tags" aria-label="Version control tools">
              <li>Git</li><li>GitHub</li>
            </ul>
          </article>
          <article class="skill-card reveal">
            <span class="skill-icon" aria-hidden="true">&gt;_</span>
            <h3>Workspace</h3>
            <p>Where the experiments happen.</p>
            <ul class="tags" aria-label="Development editors">
              <li>VS Code</li><li>Cursor</li>
            </ul>
          </article>
        </div>
      </section>
  
      <section class="section container education-section" id="education" aria-labelledby="education-title">
        <div class="section-heading reveal">
          <div>
            <p class="eyebrow">04 / EDUCATION</p>
            <h2 id="education-title">Learning is <span class="accent">continuous.</span></h2>
          </div>
        </div>
  
        <div class="education-card reveal">
          <div class="school">
            <span class="eyebrow">HIGH SCHOOL</span>
            <h3>Greenville Technical<br>Charter High School</h3>
            <p>Building a foundation for what comes next.</p>
          </div>
          <dl class="academic-stats">
            <div><dt>Weighted GPA</dt><dd>5.016</dd></div>
            <div><dt>SAT</dt><dd>1280</dd></div>
            <div><dt>Class rank</dt><dd>Top 20%</dd></div>
          </dl>
        </div>
      </section>
  
      <section class="section contact-section" id="contact" aria-labelledby="contact-title">
        <div class="container contact-inner reveal">
          <p class="eyebrow"><span class="status-dot" aria-hidden="true"></span> 05 / START A CONVERSATION</p>
          <h2 id="contact-title">Great things start<br>with <span class="gradient-text">“hello.”</span></h2>
          <p>Have an idea, a question, or something cool to build? Let’s talk.</p>
          <a class="contact-email" href="mailto:atwam9@gmail.com">
            atwam9@gmail.com <span aria-hidden="true">↗</span>
          </a>
          <button class="button button-secondary copy-email" type="button" hidden>
            Copy email <span aria-hidden="true">⧉</span>
          </button>
          <p class="copy-status" role="status" aria-live="polite"></p>
        </div>
      </section>
    </main>
  
    <footer class="container footer">
      <p>© <span id="year">2026</span> Adam Twam</p>
      <p>BUILT WITH CURIOSITY<span class="accent">.</span></p>
      <div class="footer-actions">
        <button class="motion-toggle" type="button" aria-pressed="false" hidden>Pause motion</button>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
  </body>
  </html>
  