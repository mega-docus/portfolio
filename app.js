/**
 * Nitin Mishra - Portfolio Interactive Controller
 * Features:
 * - Real-time PR search & category filter
 * - Light/Dark theme switch with localStorage persistence
 * - Certificate Lightbox viewer with ESC key handler
 * - Scroll progress bar & active nav highlighting
 * - Click-to-copy utility with toast notification
 * - Expandable PR inspection drawers
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll Progress Bar
  const progressBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (totalHeight > 0) {
      const progress = (window.scrollY / totalHeight) * 100;
      progressBar.style.width = `${progress}%`;
    }
  });

  // 2. Back-to-Top Button
  const backToTopBtn = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add("visible");
    } else {
      backToTopBtn.classList.remove("visible");
    }
  });
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. Theme Toggle (Dark / Light)
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const currentTheme = localStorage.getItem("portfolio-theme") || "dark";
  document.documentElement.setAttribute("data-theme", currentTheme);
  updateThemeIcon(currentTheme);

  themeToggleBtn.addEventListener("click", () => {
    const activeTheme = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", activeTheme);
    localStorage.setItem("portfolio-theme", activeTheme);
    updateThemeIcon(activeTheme);
    showToast(`Switched to ${activeTheme} mode`);
  });

  function updateThemeIcon(theme) {
    themeToggleBtn.innerHTML = theme === "light" ? "&#127769;" : "&#9728;&#65039;";
    themeToggleBtn.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} theme`);
  }

  // 4. Mobile Navigation Drawer
  const mobileToggle = document.getElementById("mobile-nav-toggle");
  const mainNav = document.querySelector(".main-nav");
  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      mainNav.classList.toggle("mobile-open");
    });
  }

  document.querySelectorAll(".main-nav a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("mobile-open");
    });
  });

  // 5. Scroll Spy for Active Navigation
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll("nav.main-nav a");

  window.addEventListener("scroll", () => {
    let currentId = "";
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 120;
      if (window.scrollY >= sectionTop) {
        currentId = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${currentId}`) {
        link.classList.add("active");
      }
    });
  });

  // 6. S&AI Pull Requests Live Search & Category Filtering
  const searchInput = document.getElementById("pr-search-input");
  const filterPills = document.querySelectorAll(".filter-pill");
  const prCards = document.querySelectorAll(".pr-card");
  const noMatchesNotice = document.getElementById("no-pr-matches");

  let currentCategory = "all";
  let searchKeyword = "";

  function filterPRs() {
    let visibleCount = 0;
    prCards.forEach(card => {
      const cardText = card.textContent.toLowerCase();
      const cardCategory = card.getAttribute("data-category") || "";

      const matchesKeyword = searchKeyword === "" || cardText.includes(searchKeyword);
      const matchesCategory = currentCategory === "all" || cardCategory === currentCategory;

      if (matchesKeyword && matchesCategory) {
        card.style.display = "flex";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    if (noMatchesNotice) {
      noMatchesNotice.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchKeyword = e.target.value.toLowerCase().trim();
      filterPRs();
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener("click", () => {
      filterPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentCategory = pill.getAttribute("data-filter") || "all";
      filterPRs();
    });
  });

  // 7. PR Detail Drawer Accordion Toggle
  document.querySelectorAll(".details-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const drawer = document.getElementById(targetId);
      if (drawer) {
        drawer.classList.toggle("open");
        btn.textContent = drawer.classList.contains("open") ? "Hide Evidence ▲" : "Inspect Code & Evidence ▼";
      }
    });
  });

  // 8. Certificate Lightbox Modal
  const modalBackdrop = document.getElementById("cert-modal");
  const modalImg = document.getElementById("modal-img");
  const modalCaption = document.getElementById("modal-caption-text");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  document.querySelectorAll(".cert-thumbnail-card").forEach(thumb => {
    thumb.addEventListener("click", () => {
      const img = thumb.querySelector("img");
      const caption = thumb.getAttribute("data-caption") || img.getAttribute("alt");
      modalImg.src = img.src;
      modalCaption.textContent = caption;
      modalBackdrop.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  });

  function closeModal() {
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeModal();
    }
  });

  // 9. Toast Notification & Copy-to-Clipboard Utility
  window.showToast = function(message) {
    let toast = document.getElementById("toast-notice");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast-notice";
      toast.className = "toast-notice";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 2800);
  };

  document.querySelectorAll("[data-copy]").forEach(el => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const text = el.getAttribute("data-copy");
      navigator.clipboard.writeText(text).then(() => {
        showToast(`Copied to clipboard: ${text}`);
      }).catch(() => {
        showToast("Copied to clipboard!");
      });
    });
  });
});
