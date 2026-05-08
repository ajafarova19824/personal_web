const menuBtn = document.getElementById("menuBtn");
const siteHeader = document.querySelector(".site-header");
const themeToggle = document.getElementById("themeToggle");
const mainNav = document.getElementById("mainNav");
const scrollTopBtn = document.getElementById("scrollTopBtn");
const heroSection = document.querySelector(".hero");
const heroAvatar = document.getElementById("heroAvatar");
const navLinks = Array.from(document.querySelectorAll(".main-nav a"));
const sections = Array.from(document.querySelectorAll("main section[id]"));
const revealEls = Array.from(document.querySelectorAll(".reveal"));
const projectCards = Array.from(document.querySelectorAll(".project-card"));
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
const yearEl = document.getElementById("year");
const localTimeEl = document.getElementById("localTime");
const sessionUptimeEl = document.getElementById("sessionUptime");
const scrollDepthEl = document.getElementById("scrollDepth");
const THEME_KEY = "cv-theme";
const sessionStartMs = Date.now();
let lastScrollY = window.scrollY || 0;

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const applyTheme = (theme) => {
  const isLight = theme === "light";
  document.body.classList.toggle("theme-light", isLight);
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", isLight ? "true" : "false");
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }
};

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === "light" || savedTheme === "dark") {
  applyTheme(savedTheme);
} else {
  applyTheme("dark");
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.contains("theme-light");
    const nextTheme = isLight ? "dark" : "light";
    applyTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  });
}

if (heroSection && heroAvatar) {
  heroAvatar.addEventListener("mouseenter", () => {
    heroSection.classList.add("photo-hover");
  });
  heroAvatar.addEventListener("mouseleave", () => {
    heroSection.classList.remove("photo-hover");
  });
}

if (menuBtn && mainNav) {
  menuBtn.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
    });
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      }
    });
  },
  { threshold: 0.15 }
);

revealEls.forEach((el) => revealObserver.observe(el));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("active", isActive);
      });
    });
  },
  { threshold: 0.45 }
);

sections.forEach((section) => sectionObserver.observe(section));

const updateScrollTopButton = () => {
  if (!scrollTopBtn) return;
  const scrollY = window.scrollY || document.documentElement.scrollTop;
  scrollTopBtn.classList.toggle("visible", scrollY > 240);
  const bobOffset = Math.min(14, scrollY * 0.02);
  scrollTopBtn.style.setProperty("--scroll-bob", `${bobOffset}px`);
};

const formatTime = (date) => {
  return date.toLocaleTimeString("en-GB", { hour12: false });
};

const updateEngineeringMonitor = () => {
  if (localTimeEl) {
    localTimeEl.textContent = formatTime(new Date());
  }
  if (sessionUptimeEl) {
    const totalSec = Math.floor((Date.now() - sessionStartMs) / 1000);
    const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const sec = String(totalSec % 60).padStart(2, "0");
    sessionUptimeEl.textContent = `${min}:${sec}`;
  }
  if (scrollDepthEl) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.round((window.scrollY / maxScroll) * 100) : 0;
    scrollDepthEl.textContent = `${Math.max(0, Math.min(100, progress))}%`;
  }
};

const applyProjectFilter = (filter) => {
  projectCards.forEach((card) => {
    const categories = card.dataset.category || "";
    const show = filter === "all" || categories.includes(filter);
    card.classList.toggle("hidden", !show);
  });
};

const updateNavbarVisibility = () => {
  if (!siteHeader) return;
  const currentY = window.scrollY || document.documentElement.scrollTop;
  const scrollingDown = currentY > lastScrollY;
  const nearTop = currentY < 80;
  const mobileMenuOpen = mainNav?.classList.contains("open");

  if (nearTop || !scrollingDown || mobileMenuOpen) {
    siteHeader.classList.remove("nav-hidden");
  } else if (currentY > 140) {
    siteHeader.classList.add("nav-hidden");
  }

  lastScrollY = Math.max(0, currentY);
};

if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", updateScrollTopButton, { passive: true });
  updateScrollTopButton();
}

window.addEventListener("scroll", updateNavbarVisibility, { passive: true });
updateNavbarVisibility();

if (filterButtons.length > 0) {
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter || "all";
      filterButtons.forEach((item) => item.classList.remove("active"));
      btn.classList.add("active");
      applyProjectFilter(filter);
    });
  });
}

window.addEventListener("scroll", updateEngineeringMonitor, { passive: true });
window.addEventListener("resize", updateEngineeringMonitor);
setInterval(updateEngineeringMonitor, 1000);
updateEngineeringMonitor();
