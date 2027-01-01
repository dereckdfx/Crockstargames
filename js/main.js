(() => {
  "use strict";
  const GAME = "https://viithegame.vercel.app";
  const slides = [
    { kicker: "CrockStar Games presenta", title: "VII", tagline: "Tu historia empieza en Oklahoma.", description: "Descubre el mundo de VII, sus personajes y todas sus ediciones.", image: "assets/vii-standard.webp", alt: "Ilustración de VII con sus dos protagonistas", primary: "Descubre VII", primaryUrl: GAME + "/", secondary: "Ver ediciones", secondaryUrl: GAME + "/store" },
    { kicker: "El mundo de VII", title: "Oklahoma", tagline: "Explora nuevos horizontes.", description: "Conoce la ciudad y las novedades del universo de VII.", image: "assets/oklahoma.webp", alt: "Vista panorámica de Oklahoma iluminada al anochecer", primary: "Ver novedades", primaryUrl: GAME + "/novedades.html", secondary: "Sitio oficial", secondaryUrl: GAME + "/" },
    { kicker: "Ediciones de VII", title: "Doomsday", tagline: "Una edición diferente.", description: "Consulta las ediciones del juego y sus detalles en la tienda oficial.", image: "assets/doomsday.webp", alt: "Arte abstracto de VII en tonos verdes", primary: "Ver ediciones", primaryUrl: GAME + "/store", secondary: "Descubre VII", secondaryUrl: GAME + "/" }
  ];
  const $ = (id) => document.getElementById(id);
  const feature = $("feature"), image = $("feature-image"), controls = $("slide-identifiers"), buttons = [...controls.querySelectorAll("button")], toggle = $("play-toggle");
  const menu = $("mobile-menu"), menuButton = $("menu-toggle");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 8500;
  let active = 0, elapsed = 0, previous = null, paused = reduceMotion.matches, hovering = false, focused = false;
  let touchStart = null;
  const updateToggle = () => {
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute("aria-label", paused ? "Reanudar carrusel" : "Pausar carrusel");
  };
  function setSlide(index) {
    active = (index + slides.length) % slides.length;
    const s = slides[active];
    elapsed = 0;
    feature.dataset.slide = String(active);
    image.src = s.image; image.alt = s.alt;
    $("feature-kicker").textContent = s.kicker;
    $("feature-title").textContent = s.title;
    $("feature-tagline").textContent = s.tagline;
    $("feature-description").textContent = s.description;
    const primary = $("feature-primary");
    primary.replaceChildren(document.createTextNode(s.primary + " "));
    const arrow = document.createElement("span"); arrow.textContent = "↗"; arrow.setAttribute("aria-hidden", "true"); primary.append(arrow); primary.href = s.primaryUrl;
    $("feature-secondary").textContent = s.secondary; $("feature-secondary").href = s.secondaryUrl;
    buttons.forEach((button, i) => button.setAttribute("aria-current", String(i === active)));
    controls.style.setProperty("--progress", "0");
    feature.classList.remove("enter"); void feature.offsetWidth; feature.classList.add("enter");
  }
  function tick(now) {
    if (previous === null) previous = now;
    const step = Math.min(now - previous, 100);
    previous = now;
    if (!paused && !hovering && !focused && !document.hidden) {
      elapsed += step;
      if (elapsed >= duration) setSlide(active + 1);
    }
    controls.style.setProperty("--progress", String(paused ? Math.max(elapsed / duration, .12) : Math.max(elapsed / duration, .025)));
    requestAnimationFrame(tick);
  }
  buttons.forEach((button) => button.addEventListener("click", () => setSlide(Number(button.dataset.slideTo))));
  controls.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault(); setSlide(active + (e.key === "ArrowRight" ? 1 : -1)); buttons[active].focus();
  });
  toggle.addEventListener("click", () => { paused = !paused; updateToggle(); });
  feature.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hovering = true; });
  feature.addEventListener("pointerleave", () => { hovering = false; });
  feature.addEventListener("focusin", () => { focused = true; });
  feature.addEventListener("focusout", (e) => { if (!feature.contains(e.relatedTarget)) focused = false; });
  feature.addEventListener("touchstart", (e) => { touchStart = [e.changedTouches[0].clientX, e.changedTouches[0].clientY]; }, { passive: true });
  feature.addEventListener("touchend", (e) => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart[0], dy = e.changedTouches[0].clientY - touchStart[1];
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) setSlide(active + (dx < 0 ? 1 : -1));
    touchStart = null;
  }, { passive: true });
  reduceMotion.addEventListener?.("change", (e) => { if (e.matches) { paused = true; updateToggle(); } });
  function setMenu(open) {
    menu.hidden = !open; menuButton.setAttribute("aria-expanded", String(open)); menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }
  menuButton.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuButton.focus(); } });
  document.addEventListener("click", (e) => { if (!menu.hidden && !menu.contains(e.target) && !menuButton.contains(e.target)) setMenu(false); });
  window.matchMedia("(min-width: 821px)").addEventListener?.("change", (e) => { if (e.matches) setMenu(false); });
  updateToggle(); requestAnimationFrame(tick);
  // Preload the other artwork after the initial page has loaded.
  window.addEventListener("load", () => { slides.slice(1).forEach((slide) => { const preload = new Image(); preload.src = slide.image; }); }, { once: true });
})();
