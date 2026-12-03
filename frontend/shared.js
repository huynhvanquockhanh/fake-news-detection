(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const themeButton = document.getElementById("theme-toggle");
  const themeKey = "veritas-ai-theme-v1";

  function setTheme(theme, persist = true) {
    const selected = theme === "dark" ? "dark" : "light";
    root.classList.toggle("dark", selected === "dark");
    body.dataset.theme = selected;
    if (themeButton) {
      themeButton.setAttribute("aria-checked", String(selected === "dark"));
      themeButton.setAttribute("aria-label", selected === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
      themeButton.setAttribute("title", selected === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối");
    }
    if (persist) {
      try { localStorage.setItem(themeKey, selected); } catch (_) { /* browser storage may be disabled */ }
    }
    window.dispatchEvent(new CustomEvent("veritas-theme-change", { detail: { theme: selected } }));
  }

  let initialTheme = "light";
  try {
    initialTheme = localStorage.getItem(themeKey) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (_) { /* use light theme */ }
  setTheme(initialTheme, false);
  themeButton?.addEventListener("click", () => setTheme(body.dataset.theme === "dark" ? "light" : "dark"));

  const navbar = document.getElementById("navbar");
  const updateNavbar = () => navbar?.classList.toggle("scrolled", window.scrollY > 28);
  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();

  const pointerFine = window.matchMedia("(pointer:fine)").matches;
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const glow = document.getElementById("cursor-glow");
  let mouseX = innerWidth / 2, mouseY = innerHeight / 2;
  let dotX = mouseX, dotY = mouseY, ringX = mouseX, ringY = mouseY;

  if (pointerFine && !reduceMotion.matches && dot && ring && glow) {
    root.style.cursor = "none";
    document.querySelectorAll("a,button,input,textarea,select,[role=button]").forEach((element) => {
      element.style.cursor = "none";
      element.addEventListener("pointerenter", () => { dot.classList.add("hover"); ring.classList.add("hover"); });
      element.addEventListener("pointerleave", () => { dot.classList.remove("hover"); ring.classList.remove("hover"); });
    });
    window.addEventListener("pointermove", (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    }, { passive: true });

    const moveCursor = () => {
      dotX += (mouseX - dotX) * .42;
      dotY += (mouseY - dotY) * .42;
      ringX += (mouseX - ringX) * .14;
      ringY += (mouseY - ringY) * .14;
      dot.style.left = `${dotX}px`; dot.style.top = `${dotY}px`;
      ring.style.left = `${ringX}px`; ring.style.top = `${ringY}px`;
      glow.style.left = `${mouseX}px`; glow.style.top = `${mouseY}px`;
      if (!document.hidden) requestAnimationFrame(moveCursor);
      else setTimeout(() => requestAnimationFrame(moveCursor), 200);
    };
    requestAnimationFrame(moveCursor);
  } else {
    dot?.remove(); ring?.remove();
    if (glow) glow.style.display = "none";
  }

  const canvas = document.getElementById("particle-canvas");
  const context = canvas?.getContext("2d", { alpha: true });
  if (!canvas || !context || reduceMotion.matches) {
    canvas?.remove();
    return;
  }

  const colors = ["#2563eb", "#38bdf8", "#0ea5e9", "#60a5fa"];
  let width = 0, height = 0, pixelRatio = 1;
  const resize = () => {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });

  const count = width < 720 ? 28 : 54;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * .28,
    vy: (Math.random() - .5) * .28,
    radius: Math.random() * 1.8 + .7,
    color: colors[Math.floor(Math.random() * colors.length)],
    phase: Math.random() * Math.PI * 2
  }));

  const drawParticles = () => {
    context.clearRect(0, 0, width, height);
    const dark = body.dataset.theme === "dark";
    const linkOpacity = dark ? .13 : .095;
    particles.forEach((particle, index) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.phase += .012;
      if (particle.x < -8) particle.x = width + 8;
      if (particle.x > width + 8) particle.x = -8;
      if (particle.y < -8) particle.y = height + 8;
      if (particle.y > height + 8) particle.y = -8;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius * (.84 + Math.sin(particle.phase) * .16), 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.globalAlpha = dark ? .46 : .3;
      context.fill();
      context.globalAlpha = 1;

      for (let other = index + 1; other < particles.length; other++) {
        const next = particles[other];
        const dx = particle.x - next.x, dy = particle.y - next.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 105) {
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(next.x, next.y);
          context.strokeStyle = particle.color;
          context.globalAlpha = linkOpacity * (1 - distance / 105);
          context.lineWidth = .7;
          context.stroke();
          context.globalAlpha = 1;
        }
      }
    });
    if (!document.hidden) requestAnimationFrame(drawParticles);
    else setTimeout(() => requestAnimationFrame(drawParticles), 300);
  };
  requestAnimationFrame(drawParticles);
})();
