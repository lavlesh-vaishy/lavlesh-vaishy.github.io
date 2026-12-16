const nav = document.querySelector(".nav");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

function updateNav() {
  nav.classList.toggle("scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateNav, { passive: true });
updateNav();

/* ---------- Glass layers: shared open/close helper ---------- */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const glassBackdrop = document.createElement("div");
glassBackdrop.className = "glass-backdrop";
glassBackdrop.setAttribute("aria-hidden", "true");
document.body.appendChild(glassBackdrop);

const glassLayers = [];

function syncBackdrop() {
  const top = glassLayers[glassLayers.length - 1];
  const show = glassLayers.length > 0 || document.body.classList.contains("glass-leaving");
  glassBackdrop.classList.toggle("visible", show);
  glassBackdrop.classList.toggle("over-nav", !!(top && top.overNav));
  const lock = glassLayers.some(l => l.lockScroll);
  if (lock && !document.body.classList.contains("glass-lock")) {
    const sb = window.innerWidth - document.documentElement.clientWidth;
    if (sb > 0) document.body.style.paddingRight = sb + "px";
    document.body.classList.add("glass-lock");
  } else if (!lock && document.body.classList.contains("glass-lock")) {
    document.body.classList.remove("glass-lock");
    document.body.style.paddingRight = "";
  }
}

function openGlass(layer) {
  if (glassLayers.includes(layer)) return;
  layer.returnFocus = document.activeElement;
  glassLayers.push(layer);
  if (layer.onOpen) layer.onOpen();
  syncBackdrop();
}

function closeGlass(layer, restoreFocus = true) {
  const i = glassLayers.indexOf(layer);
  if (i === -1) return;
  glassLayers.splice(i, 1);
  if (layer.onClose) layer.onClose();
  syncBackdrop();
  if (restoreFocus && layer.returnFocus && typeof layer.returnFocus.focus === "function") {
    layer.returnFocus.focus({ preventScroll: true });
  }
}

function closeTopGlass() {
  const top = glassLayers[glassLayers.length - 1];
  if (top) closeGlass(top);
}

glassBackdrop.addEventListener("click", closeTopGlass);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && glassLayers.length) {
    event.preventDefault();
    closeTopGlass();
  }
});

/* ---------- Mobile menu ---------- */
const menuLayer = {
  lockScroll: true,
  onOpen() {
    navLinks.classList.add("open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");
    const first = navLinks.querySelector("a:not([hidden])");
    if (first) first.focus({ preventScroll: true });
  },
  onClose() {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }
};

menuButton.addEventListener("click", () => {
  if (glassLayers.includes(menuLayer)) closeGlass(menuLayer);
  else openGlass(menuLayer);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a") && glassLayers.includes(menuLayer)) {
    closeGlass(menuLayer, false);
  }
});

// Tap outside the menu (including the nav bar) closes it
document.addEventListener("click", (event) => {
  if (!glassLayers.includes(menuLayer)) return;
  if (navLinks.contains(event.target) || menuButton.contains(event.target)) return;
  closeGlass(menuLayer, false);
});

// Desktop par resize ho to menu band
window.matchMedia("(min-width: 681px)").addEventListener("change", (e) => {
  if (e.matches && glassLayers.includes(menuLayer)) closeGlass(menuLayer, false);
});

/* ---------- Project screenshot lightbox ---------- */
const lightbox = document.createElement("div");
lightbox.className = "glass-lightbox";
lightbox.setAttribute("role", "dialog");
lightbox.setAttribute("aria-modal", "true");
lightbox.hidden = true;
lightbox.innerHTML = '<figure class="glass-lightbox-panel"><button class="glass-lightbox-close" type="button" aria-label="Close">×</button><img alt=""><figcaption></figcaption></figure>';
document.body.appendChild(lightbox);
const lbImg = lightbox.querySelector("img");
const lbCap = lightbox.querySelector("figcaption");
const lbClose = lightbox.querySelector(".glass-lightbox-close");
let lbHideTimer;

const lightboxLayer = {
  lockScroll: true,
  overNav: true,
  onOpen() {
    clearTimeout(lbHideTimer);
    lightbox.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => lightbox.classList.add("open")));
    lbClose.focus({ preventScroll: true });
  },
  onClose() {
    lightbox.classList.remove("open");
    lbHideTimer = setTimeout(() => { lightbox.hidden = true; lbImg.removeAttribute("src"); }, reduceMotion.matches ? 0 : 260);
  }
};

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeGlass(lightboxLayer);
});
lbClose.addEventListener("click", () => closeGlass(lightboxLayer));
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "Tab") { event.preventDefault(); lbClose.focus(); }
});

document.querySelectorAll(".project-shot").forEach((shot) => {
  shot.tabIndex = 0;
  shot.setAttribute("role", "button");
  shot.setAttribute("aria-haspopup", "dialog");
  const open = () => {
    lbImg.src = shot.currentSrc || shot.src;
    lbImg.alt = shot.alt;
    lbCap.textContent = shot.alt;
    lightbox.setAttribute("aria-label", shot.alt);
    openGlass(lightboxLayer);
  };
  shot.addEventListener("click", open);
  shot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
  });
});

/* ---------- New-tab links: blur the page while leaving ---------- */
let leaveTimer;
function clearLeaving() {
  clearTimeout(leaveTimer);
  if (!document.body.classList.contains("glass-leaving")) return;
  document.body.classList.remove("glass-leaving");
  syncBackdrop();
}
function blurForLeave() {
  document.body.classList.add("glass-leaving");
  syncBackdrop();
  clearTimeout(leaveTimer);
  leaveTimer = setTimeout(clearLeaving, 1500);
}
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[target="_blank"]');
  if (!link || event.defaultPrevented) return;
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  blurForLeave();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    clearTimeout(leaveTimer); // wapas aane tak blur rahe
  } else {
    setTimeout(clearLeaving, 120);
  }
});
window.addEventListener("pageshow", clearLeaving);

// Client reviews: real reviews yahan add karein — {name, place, text, stars}
const REVIEWS = [
  { name: "संजय कुमार वैश्य", place: "सिंगरौली", stars: 5, text: "बहुत अच्छी सर्विस मिली। वेबसाइट का डिजाइन और काम करने का तरीका काफी अच्छा है। समय पर सहायता मिली।" },
  { name: "उमेश कुमार पनिका", place: "सिंगरौली", stars: 5, text: "मुझे अपनी वेबसाइट बनवाने में बहुत अच्छा अनुभव रहा। काम प्रोफेशनल तरीके से किया गया।" },
  { name: "जीसू पटेल", place: "सिंगरौली", stars: 5, text: "ऑनलाइन सर्विस बहुत अच्छी है। सभी जानकारी आसानी से मिल जाती है। मैं इस काम से संतुष्ट हूँ।" }
];
const rg = document.getElementById("reviewsGrid");
if (rg && REVIEWS.length) {
  document.getElementById("reviews").hidden = false;
  document.querySelectorAll(".reviews-link").forEach(a => a.hidden = false);
  rg.innerHTML = REVIEWS.map(r => `<article class="card review-card"><div class="stars">${"★".repeat(r.stars || 5)}</div><p>“${r.text}”</p><b>${r.name}</b><span style="color:var(--muted);font-size:13px">${r.place || ""}</span></article>`).join("");
}


// Photo switcher (Field vs Formal photo) — old photo frosts out over the new one
function switchPhoto(type) {
  const source = document.getElementById('hero-source');
  const img = document.getElementById('hero-img');
  const tabOutdoor = document.getElementById('tab-outdoor');
  const tabSuit = document.getElementById('tab-suit');
  if (!source || !img || !tabOutdoor || !tabSuit) return;
  const nextTab = type === 'suit' ? tabSuit : tabOutdoor;
  if (nextTab.classList.contains('active')) return;

  const wrap = img.closest('.portrait-wrap');
  let ghost = null;
  if (wrap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && img.complete && img.naturalWidth) {
    wrap.querySelectorAll('.portrait-ghost').forEach(g => g.remove());
    ghost = document.createElement('img');
    ghost.className = 'portrait portrait-ghost';
    ghost.src = img.currentSrc || img.src;
    ghost.alt = '';
    ghost.setAttribute('aria-hidden', 'true');
    wrap.appendChild(ghost);
  }

  if (type === 'suit') {
    source.srcset = 'lavlesh-suit.webp';
    img.src = 'lavlesh-suit.jpg';
    tabSuit.classList.add('active');
    tabOutdoor.classList.remove('active');
  } else {
    source.srcset = 'lavlesh-vaishy.webp';
    img.src = 'lavlesh-vaishy.jpg';
    tabOutdoor.classList.add('active');
    tabSuit.classList.remove('active');
  }
  tabSuit.setAttribute('aria-selected', String(type === 'suit'));
  tabOutdoor.setAttribute('aria-selected', String(type !== 'suit'));

  if (!ghost) return;
  let started = false;
  const fade = () => {
    if (started) return;
    started = true;
    requestAnimationFrame(() => ghost.classList.add('leaving'));
    setTimeout(() => ghost.remove(), 650);
  };
  img.addEventListener('load', fade, { once: true });
  img.addEventListener('error', fade, { once: true });
  setTimeout(fade, 700); // agar load event na aaye
}

// Review form: WhatsApp par review bhejta hai
const rf = document.getElementById("reviewForm");
if (rf) rf.addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(rf);
  const name = (f.get("name")||"").toString().trim().slice(0,60);
  const place = (f.get("place")||"").toString().trim().slice(0,60);
  const text = (f.get("text")||"").toString().trim().slice(0,500);
  const stars = Number(f.get("stars")) || 5;
  const msg = `⭐ Naya review\nNaam: ${name}\nGaon/Shahar: ${place}\nRating: ${"★".repeat(stars)}\nReview: ${text}`;
  blurForLeave();
  window.open("https://wa.me/919893878855?text=" + encodeURIComponent(msg), "_blank", "noopener");
  document.getElementById("reviewMsg").hidden = false;
  rf.reset();
});
