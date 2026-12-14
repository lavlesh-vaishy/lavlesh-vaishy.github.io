const nav = document.querySelector(".nav");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

function updateNav() {
  nav.classList.toggle("scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateNav, { passive: true });
updateNav();

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  document.body.classList.toggle("menu-open", isOpen);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }
});

// Client reviews: real reviews yahan add karein — {name, place, text, stars}
const REVIEWS = [];
const rg = document.getElementById("reviewsGrid");
if (rg && REVIEWS.length) {
  document.getElementById("reviews").hidden = false;
  document.querySelectorAll(".reviews-link").forEach(a => a.hidden = false);
  rg.innerHTML = REVIEWS.map(r => `<article class="card review-card"><div class="stars">${"★".repeat(r.stars || 5)}</div><p>“${r.text}”</p><b>${r.name}</b><span style="color:var(--muted);font-size:13px">${r.place || ""}</span></article>`).join("");
}
