import { burstTime, drawSwan, finaleEnd } from "./swan";

// Time, position, radius, pattern, outer sparks and inner sparks.
const score = [
  [1.25, 0.32, 0.26, 0.17, "peony", "#ff355c", "#ffba42"],
  [2.92, 0.69, 0.22, 0.15, "ring", "#24efa4", "#bcffdd"],
  [3.43, 0.57, 0.31, 0.10, "star", "#ff63b6", "#ffcd76"],
  [5.28, 0.44, 0.24, 0.20, "willow", "#ffad36", "#ff6643"],
  [7.45, 0.24, 0.28, 0.14, "palm", "#bd66ff", "#ff74cf"],
  [7.80, 0.76, 0.26, 0.15, "chrysanthemum", "#12dfdb", "#83ffab"],
] as const;

function makeGlow(colour: string) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const brush = sprite.getContext("2d");
  if (brush) {
    const light = brush.createRadialGradient(16, 16, 0, 16, 16, 16);
    light.addColorStop(0, "#ffffff");
    light.addColorStop(0.13, colour + "d9");
    light.addColorStop(0.42, colour + "42");
    light.addColorStop(1, colour + "00");
    brush.fillStyle = light;
    brush.fillRect(0, 0, 32, 32);
  }
  return sprite;
}

const blue = "#187aff";
const swanGlow = makeGlow(blue);

function makeShell([time, x, y, radius, pattern, colour, accent]: typeof score[number]) {
  const glow = makeGlow(colour);
  const innerGlow = makeGlow(accent);
  const count = pattern === "ring" ? 52 : Math.round(radius * 590);
  const sparks = Array.from({ length: count }, (_, i) => {
    const turn = 2 * Math.PI * i / count;
    const depth = Math.random() * 2 - 1;
    let angle = i * 2.4 + Math.random() * 0.12;
    let speed = Math.sqrt(1 - depth * depth) * (0.85 + Math.random() * 0.25);
    let trail = 0.8 + Math.random() * 0.35;
    let gravity = 0.09 + Math.random() * 0.045;
    let life = (1.3 + radius * 9) * (0.52 + Math.random() * 0.42);

    switch (pattern) {
      case "ring":
        angle = turn;
        speed = 0.97 + Math.random() * 0.05;
        trail = 0.35;
        gravity = 0.07;
        life = 1.65 + Math.random() * 0.35;
        break;
      case "star":
        angle = turn;
        speed = 0.55 + 0.5 * Math.abs(Math.cos(5 * angle));
        break;
      case "willow":
        trail = 1.8;
        life = 2.5 + Math.random() * 0.65;
        break;
      case "palm":
        angle = (i % 9) * Math.PI * 2 / 9 + (Math.random() - 0.5) * 0.09;
        speed = 0.45 + Math.random() * 0.65;
        trail = 1.45;
        break;
      case "chrysanthemum":
        angle = turn;
        speed = (i % 2 ? 0.56 : 1) * (0.92 + Math.random() * 0.13);
        break;
    }
    const inner = speed < 0.68;
    return {
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      life, trail, gravity,
      colour: inner ? accent : colour,
      glow: inner ? innerGlow : glow,
      phase: Math.random() * 6.28,
      weight: 0.65 + Math.random() * 0.85,
    };
  });
  return { time, x, y, radius, colour, glow, sparks };
}

export function launchFireworks(canvas: HTMLCanvasElement, onFinish?: () => void): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;
  const scene = canvas.parentElement;
  const shells = score.map(makeShell);

  let start = performance.now();
  let hiddenAt = document.hidden ? start : null;
  let frame = 0;
  let previous = -1;
  let lastFlash = "0";

  function visibilityChanged() {
    if (document.hidden && hiddenAt === null) {
      hiddenAt = performance.now();
      cancelAnimationFrame(frame);
    } else if (!document.hidden && hiddenAt !== null) {
      start += performance.now() - hiddenAt;
      hiddenAt = null;
      frame = requestAnimationFrame(draw);
    }
  }

  function stop() {
    document.removeEventListener("visibilitychange", visibilityChanged);
    cancelAnimationFrame(frame);
    scene?.style.removeProperty("--flash");
    scene?.style.removeProperty("--burst");
    canvas.width = canvas.height = 1;
  }

  function draw(now: number) {
    const elapsed = (now - start) / 1000;
    if (elapsed >= finaleEnd) {
      stop();
      onFinish?.();
      return;
    }
    frame = requestAnimationFrame(draw);
    if (elapsed - previous < 1 / 65) return;
    previous = elapsed;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2_500_000 / (w * h)));
    const width = Math.round(w * ratio);
    const height = Math.round(h * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    let flash = 0;

    for (const shell of shells) {
      const t = elapsed - shell.time;
      if (t < -1.05 || t > 3.2) continue;
      const x = w * shell.x;
      const y = h * shell.y;
      const radius = Math.min(w * 1.16, h) * shell.radius;
      if (t < 0) {
        // The ascent slows near the apex. Stagger the embers along its path.
        ctx.fillStyle = shell.colour;
        for (let i = 0; i < 32; i++) {
          const age = (i / 32) ** 1.6;
          const u = (age * 0.32 - t) / 1.05;
          if (u > 1) break;
          const px = x + (0.5 - shell.x) * radius * u + Math.sin(i * 19.3) * age * 3;
          const py = y + (h * 0.49 - y) * u * (0.5 + 0.5 * u);
          ctx.globalAlpha = (1 - age) ** 2;
          const size = i === 0 ? 2.7 : 1.45;
          if (i === 0) ctx.drawImage(shell.glow, px - 9, py - 9, 20, 20);
          ctx.fillRect(px, py, size, size);
        }
        continue;
      }

      if (t < 0.12) scene?.style.setProperty("--burst", shell.colour);
      flash = Math.max(flash, Math.exp(-4.5 * t));
      const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
      halo.addColorStop(0, shell.colour);
      halo.addColorStop(0.28, shell.colour + "45");
      halo.addColorStop(1, shell.colour + "00");
      ctx.globalAlpha = 0.85 * Math.exp(-9 * t) + 0.15 * Math.exp(-1.7 * t);
      ctx.fillStyle = halo;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

      // Sample the trajectory by time so slow frames never lengthen the trails.
      const distance = radius * (1 - Math.exp(-2.2 * t));
      const fall = radius * t * t;
      const drift = radius * 0.025 * t * t;

      ctx.fillStyle = "#fff6db";
      for (const spark of shell.sparks) {
        if (t >= spark.life) continue;
        ctx.strokeStyle = spark.colour;
        const { dx, dy, phase, weight, gravity, trail } = spark;
        const px = x + dx * distance + drift;
        const py = y + dy * distance + fall * gravity;
        const fade = Math.min(1, (spark.life - t) * 1.6);
        const shimmer = 1 - Math.min(0.44, t * 0.35) * (1 + Math.sin(phase + weight * t * 11));
        const spacing = (0.065 + t * 0.095) * trail;
        let sx = px;
        let sy = py;
        for (let i = 1; i <= 3; i++) {
          const tail = Math.max(0, t - spacing * i);
          const length = radius * (1 - Math.exp(-2.2 * tail));
          ctx.globalAlpha = fade * (0.6 + 0.4 * shimmer) * (0.94 - i * 0.26);
          ctx.lineWidth = weight * (1.45 - i * 0.28);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          sx = x + dx * length + radius * 0.025 * tail * tail;
          sy = y + dy * length + radius * gravity * tail * tail;
          // A control point halfway through each segment bends the longest hanging trails as they fall.
          const mid = (tail + t - spacing * (i - 1)) / 2;
          const control = radius * (1 - Math.exp(-2.2 * mid));
          ctx.quadraticCurveTo(x + dx * control + radius * 0.025 * mid * mid,
            y + dy * control + radius * gravity * mid * mid, sx, sy);
          ctx.stroke();
          if (!tail) break;
        }
        ctx.globalAlpha = fade * shimmer;
        const size = (6 + Math.min(t, 1) * 2) * weight;
        ctx.drawImage(spark.glow, px - size, py - size, size * 2, size * 2);
        ctx.fillRect(px - weight, py - weight, weight * 1.8, weight * 1.8);
      }
    }

    const swanAge = elapsed - burstTime;
    if (swanAge >= 0 && swanAge < 0.12) scene?.style.setProperty("--burst", blue);
    if (swanAge >= 0) flash = Math.max(flash, Math.exp(-3.5 * swanAge));
    drawSwan(ctx, swanGlow, w, h, swanAge);

    const value = flash.toFixed(2);
    if (value !== lastFlash) scene?.style.setProperty("--flash", value);
    lastFlash = value;
  }

  document.addEventListener("visibilitychange", visibilityChanged);
  if (hiddenAt === null) frame = requestAnimationFrame(draw);
  return stop;
}
