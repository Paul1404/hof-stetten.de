import points from "../assets/swan-points.json";
import textureUrl from "../assets/swan.webp?url";

const texture = new Image();
texture.src = textureUrl;

const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const tau = Math.PI * 2;
// Points are relative to the centre of the traced artwork, including its feather detail.
const scale = 0.199;
// Distribute the burst evenly but keep neighbours together as the outline forms.
const byAngle = [...points].sort(
  ([x, y], [u, v]) => Math.atan2(y, x) - Math.atan2(v, u),
);
const sparks = byAngle.map(([x, y, edge], index) => {
  const X = x * scale,
    Y = y * scale;
  return {
    X,
    Y,
    edge,
    amber: x < -320 && y > -170 && y < -70,
    a: tau * (index / points.length - 0.5) + 0.14 * (Math.random() - 0.5),
    d: Math.min(
      1.05,
      (Math.hypot(X, Y) / 85) * 0.56 + 0.55 * Math.random() + 0.09,
    ),
    seed: Math.random(),
    r: (0.23 + 0.6 * Math.random()) * (edge ? 0.98 : 0.72),
  };
});
const stars = Array.from({ length: 145 }, () => [
  Math.random(),
  Math.random() * 295,
  Math.random(),
  Math.random(),
]);

function star(
  ctx: CanvasRenderingContext2D,
  glow: HTMLCanvasElement,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(glow, x - r * 2, y - r * 2, 4 * r, 4 * r);
  ctx.fillStyle = "#daeeff";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      R = i % 2 ? r * 0.1 : r;
    ctx.lineTo(x + 0.72 * R * Math.cos(a), y + R * Math.sin(a));
  }
  ctx.closePath();
  ctx.fill();
}

export const burstTime = 10;
const formed = 3.2;
const dissolve = formed + 3;
export const finaleEnd = burstTime + dissolve + 3.8;

export function drawSwan(
  ctx: CanvasRenderingContext2D,
  glow: HTMLCanvasElement,
  width: number,
  height: number,
  t: number,
) {
  if (t < -1.05) return;
  // Keep the flight above the village, scaling the sky and the artwork together.
  const zoom = Math.min(width / 390, (height / 704) * 1.35, 1.65);
  const w = width / zoom,
    h = height / zoom,
    ox = w * 0.51,
    oy = h * 0.215;
  ctx.scale(zoom, zoom);
  if (t < 0) {
    for (let i = 0; i < 32; i++) {
      const u = -t + i * 0.009;
      ctx.globalAlpha = (1 - i / 32) ** 3;
      const r = i ? 2 : 11;
      ctx.drawImage(
        glow,
        ox - r,
        oy + u * (0.5 + 0.5 * u) * h * 0.26 - r,
        r * 2,
        r * 2,
      );
    }
    return;
  }
  const magic = smooth(t / 2.1) * (1 - smooth((t - dissolve - 0.4) / 3.4));
  const presence =
    smooth((t - 1.6) / (formed - 1.6)) * (1 - smooth((t - dissolve) / 1.4));
  ctx.globalCompositeOperation = "source-over";
  const veil = ctx.createLinearGradient(0, 0, 0, 345);
  veil.addColorStop(0, "#03091a");
  veil.addColorStop(0.52, "#090e28");
  veil.addColorStop(1, "#0e163100");
  ctx.globalAlpha = 0.87 * magic;
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, 345);
  ctx.globalCompositeOperation = "lighter";
  for (const [x, y, z, q] of stars) {
    const A =
      magic *
      (1 - smooth((y - 195) / 100)) *
      (0.5 + 0.45 * Math.sin(2 * t + q * tau));
    const X = x * w + 7 * Math.sin(q * 7 + t * 0.62),
      Y = y - 3 * t * z;
    ctx.globalAlpha = A;
    ctx.fillStyle = "#e2edff";
    ctx.beginPath();
    ctx.arc(X, Y, 0.24 + z * 0.55, 0, tau);
    ctx.fill();
    if (z > 0.92) star(ctx, glow, X, Y, 2 + q * 4, A * 0.74);
  }
  ctx.globalAlpha = 0.8 * Math.exp(-t * 7);
  ctx.drawImage(glow, ox - 105, oy - 105, 210, 210);
  const X0 = ox - 11 * smooth(t / dissolve),
    Y0 = oy + 2 * Math.sin(1.7 * t);
  ctx.save();
  ctx.translate(X0, Y0);
  ctx.scale(1.25, 1);
  const mist = ctx.createRadialGradient(0, 0, 1, 0, 0, 117);
  mist.addColorStop(0, "#278afa");
  mist.addColorStop(0.62, "#164bcc");
  mist.addColorStop(1, "#30266900");
  ctx.globalAlpha = magic * 0.44;
  ctx.fillStyle = mist;
  ctx.fillRect(-120, -120, 240, 240);
  ctx.restore();
  ctx.globalAlpha = presence * 0.95;
  if (presence > 0 && texture.complete && texture.naturalWidth)
    ctx.drawImage(
      texture,
      X0 - 425 * scale,
      Y0 - 330 * scale,
      845 * scale,
      690 * scale,
    );
  // A single glint travels from the crown to the wingtips during the hold.
  const glint = 225 * smooth((t - formed) / (dissolve - formed)) - 115;
  const radius = 103 * (1 - Math.exp(-3.3 * t));
  const swirl = 0.68 * Math.sin(t * 1.1);
  for (const { X, Y, a, d, seed, r, edge, amber } of sparks) {
    // Guide each ember to its own point, then let it rise away.
    const merge = smooth((t - 0.44 - seed * 0.52 - X * 0.002) / 1.95),
      release = Math.max(0, t - dissolve - seed * 0.55 - (X + 85) * 0.004);
    const rad = radius * d;
    const angle = a + swirl + 0.38 * (seed - 0.5);
    const f = smooth(release / 2.42);
    if (f === 1) continue;
    const x =
      X0 +
      X * merge +
      (1 - merge) * rad * Math.cos(angle) +
      f * (94 + Math.cos(a + release * 2) * 52);
    const y =
      Y0 +
      Y * merge +
      (1 - merge) * (rad * Math.sin(angle) + 4 * t * t) -
      f * (38 + seed * 107) +
      f * Math.sin(a + release) * 27;
    const gleam = presence * smooth(1 - Math.abs(X + Y * 0.3 - glint) / 22);
    const alpha =
      (1 - f) *
      (0.61 + 0.23 * Math.sin(seed * 345 + t * (3 + seed * 2)) + 0.16 * gleam);
    ctx.globalAlpha = alpha * (0.56 + 0.31 * merge);
    ctx.fillStyle = amber && merge > 0.9 ? "#ff8b22" : seed > 0.75 ? "#a4eaff" : "#368bff";
    const size = r * (1.85 - 0.72 * merge + 0.44 * gleam);
    ctx.beginPath();
    ctx.arc(x, y, size, 0, tau);
    ctx.fill();
    if (seed > 0.66) {
      const R = size * (9 + 3 * Math.sin(t * 5 + seed * 51));
      ctx.globalAlpha = alpha * 0.92;
      ctx.drawImage(glow, x - R, y - R, 2 * R, 2 * R);
    }
    if (seed > 0.946 && edge)
      star(
        ctx,
        glow,
        x,
        y,
        3 + seed * 3,
        alpha *
          merge *
          (0.65 * gleam +
            0.35 * Math.max(0, Math.sin(t * 3 + seed * 500)) ** 14),
      );
  }
}
