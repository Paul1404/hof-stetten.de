export function startSnow(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  // A soft edge keeps the nearest flakes slightly out of focus.
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 24;
  const brush = sprite.getContext("2d");
  if (!brush) return () => {};
  const flake = brush.createRadialGradient(12, 12, 0, 12, 12, 12);
  flake.addColorStop(0, "#fff");
  flake.addColorStop(0.35, "rgba(235,246,255,.86)");
  flake.addColorStop(1, "rgba(215,232,255,0)");
  brush.fillStyle = flake;
  brush.fillRect(0, 0, 24, 24);

  const flakes = Array.from({ length: 100 }, () => {
    const depth = Math.random() ** 2;
    return {
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      flutter: 0.55 + Math.random() * 0.6,
      speed: 9 + depth * 19 + Math.random() * 4,
      size: 2.4 + depth * 4.6,
      opacity: 0.25 + 0.18 * depth + Math.random() * 0.14,
    };
  });

  let width = 0, height = 0, count = 0;
  const interval = 1000 / 30;
  let time = 0, previous = 0, nextDraw = 0, frame = 0;
  let visible = false, disposed = false;

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (now + 0.5 < nextDraw) return;
    const dt = nextDraw ? Math.min((now - previous) / 1000, 0.1) : 0;
    // Keep the cadence across refresh rates without catching up on missed frames.
    nextDraw = nextDraw && now - nextDraw < interval ? nextDraw + interval : now + interval;
    previous = now;
    time += dt;
    const wind = 0.18 + 0.23 * Math.sin(time * 0.32);
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < count; i++) {
      const f = flakes[i];
      const sway = Math.sin(time * f.flutter + f.phase);
      const fall = f.speed * dt;
      f.x = (f.x + fall * (wind + 0.24 * sway) / (width + 8) + 1) % 1;
      f.y = (f.y + fall / (height + 8)) % 1;
      ctx.globalAlpha = f.opacity * (0.85 + 0.15 * sway);
      ctx.drawImage(sprite, f.x * (width + 8) - 8, f.y * (height + 8) - 8, f.size, f.size);
    }
  };

  function sync() {
    cancelAnimationFrame(frame);
    nextDraw = 0;
    if (!disposed && visible && !document.hidden && width && height) {
      frame = requestAnimationFrame(draw);
    }
  }

  const size = new ResizeObserver(([entry]) => {
    if (disposed) return;
    ({ width, height } = entry.contentRect);
    count = Math.min(flakes.length, Math.ceil(width * height / 11000));
    const scale = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(2_000_000 / (width * height)));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    sync();
  });
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  size.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", sync);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", sync);
    size.disconnect();
    visibility.disconnect();
    canvas.width = canvas.height = 0;
  };
}
