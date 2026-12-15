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


// Photo switcher (Field vs Formal photo)
function switchPhoto(type) {
  const source = document.getElementById('hero-source');
  const img = document.getElementById('hero-img');
  const tabOutdoor = document.getElementById('tab-outdoor');
  const tabSuit = document.getElementById('tab-suit');
  if (!source || !img || !tabOutdoor || !tabSuit) return;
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
  window.open("https://wa.me/919893878855?text=" + encodeURIComponent(msg), "_blank", "noopener");
  document.getElementById("reviewMsg").hidden = false;
  rf.reset();
});
