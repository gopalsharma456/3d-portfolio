(() => {
  const root = document.documentElement;
  const toggle = document.querySelector("[data-theme-toggle]");
  let theme = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const renderIcon = () => {
    toggle.innerHTML =
      theme === "dark"
        ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path></svg>'
        : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    toggle.setAttribute(
      "aria-label",
      `Switch to ${theme === "dark" ? "light" : "dark"} mode`,
    );
  };
  root.setAttribute("data-theme", theme);
  renderIcon();
  toggle.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    renderIcon();
  });

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bgCanvas = document.getElementById("bg-canvas");
  const bgCtx = bgCanvas.getContext("2d");
  const portfolioCanvas = document.getElementById("portfolio-canvas");
  const pCtx = portfolioCanvas.getContext("2d");
  const prefersDark = () => root.getAttribute("data-theme") === "dark";

  const particles = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 3,
    speed: 0.00015 + Math.random() * 0.00035,
    drift: (Math.random() - 0.5) * 0.0005,
    alpha: 0.15 + Math.random() * 0.2,
  }));

  function resizeCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeAll() {
    resizeCanvas(bgCanvas);
    resizeCanvas(portfolioCanvas);
  }

  function drawBackground(t) {
    const w = bgCanvas.clientWidth,
      h = bgCanvas.clientHeight;
    bgCtx.clearRect(0, 0, w, h);
    particles.forEach((p, idx) => {
      p.y = (p.y + p.speed) % 1;
      p.x = (p.x + Math.sin(t * 0.0002 + idx) * p.drift + 1) % 1;
      const x = p.x * w,
        y = p.y * h;
      bgCtx.beginPath();
      bgCtx.fillStyle = prefersDark()
        ? `rgba(114,180,227,${p.alpha})`
        : `rgba(1,105,111,${p.alpha})`;
      bgCtx.arc(x, y, p.r, 0, Math.PI * 2);
      bgCtx.fill();
    });
  }

  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawPortfolioScene(t) {
    const w = portfolioCanvas.clientWidth,
      h = portfolioCanvas.clientHeight;
    pCtx.clearRect(0, 0, w, h);
    const centerX = w * 0.5;
    const centerY = h * 0.5;
    const wave = Math.sin(t * 0.0012);
    const layers = [
      { z: -80, offX: -20, offY: 12, rot: -0.24, alpha: 0.22 },
      { z: -20, offX: 10, offY: -8, rot: 0.16, alpha: 0.38 },
      { z: 40, offX: 0, offY: 0, rot: -0.08, alpha: 0.65 },
    ];
    layers.forEach((layer, i) => {
      const scale = 1 + layer.z / 700;
      const width = 250 * scale;
      const height = 340 * scale;
      const x = centerX - width / 2 + layer.offX + wave * (8 + i * 4);
      const y =
        centerY - height / 2 + layer.offY + Math.cos(t * 0.001 + i) * 12;
      pCtx.save();
      pCtx.translate(x + width / 2, y + height / 2);
      pCtx.rotate(layer.rot + wave * 0.04);
      pCtx.translate(-(x + width / 2), -(y + height / 2));
      roundedRect(pCtx, x, y, width, height, 26);
      const grad = pCtx.createLinearGradient(x, y, x + width, y + height);
      grad.addColorStop(
        0,
        prefersDark()
          ? `rgba(37,35,31,${layer.alpha})`
          : `rgba(255,255,255,${layer.alpha})`,
      );
      grad.addColorStop(
        1,
        prefersDark()
          ? `rgba(29,28,25,${layer.alpha + 0.12})`
          : `rgba(242,239,233,${layer.alpha + 0.12})`,
      );
      pCtx.fillStyle = grad;
      pCtx.fill();
      pCtx.strokeStyle = prefersDark()
        ? "rgba(221,216,207,.12)"
        : "rgba(40,37,29,.10)";
      pCtx.lineWidth = 1;
      pCtx.stroke();
      pCtx.restore();
    });
  }

  let raf;
  function animate(t) {
    drawBackground(t);
    drawPortfolioScene(t);
    if (!reduceMotion) raf = requestAnimationFrame(animate);
  }

  resizeAll();
  if (reduceMotion) {
    drawBackground(0);
    drawPortfolioScene(0);
  } else {
    animate(0);
  }
  window.addEventListener("resize", resizeAll);
})();
