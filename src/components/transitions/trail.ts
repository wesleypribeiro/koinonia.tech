import { brand } from "@/lib/brand";
import { createRibbonSampler } from "@/lib/particles";
import { cubic, smooth, type Point } from "./geometry";

// As sementes são estáveis. A mesma posição na rolagem reproduz o mesmo rastro.
export function createTrail(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const dust: { u: number; v: number; size: number; depth: number }[] = [];
  const sample = createRibbonSampler((_, u, v, size, depth) =>
    dust.push({ u, v, size, depth }),
  );
  sample(0, 4, 125, 1);
  let w = 0,
    h = 0,
    count = 0;
  function resize(width: number, height: number, compact: boolean) {
    if (!ctx) return;
    w = width;
    h = height;
    count = compact ? 125 : width < 700 ? 250 : 500;
    const density = Math.min(devicePixelRatio, compact ? 1 : 1.45);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
  }
  function draw(start: Point, end: Point, progress: number, compact: boolean) {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const dx = end.x - start.x,
      dy = end.y - start.y;
    const spread = smooth(progress, 0.23, 0.6);
    const control = {
      x: compact ? w + 5 : start.x + dx * 0.86 + 0.32 * dy,
      y: start.y + dy * 0.02,
    };
    const bend = {
      x: compact ? w + 6 : end.x - dx * 0.26,
      y: end.y - dy * 0.48,
    };
    // A luz se concentra atrás do vidro e se desfaz antes de chegar ao nó.
    const glow = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
    glow.addColorStop(0, "#10b39a00");
    glow.addColorStop(0.13, "#10b39a55");
    glow.addColorStop(0.32, "#23ffd6");
    glow.addColorStop(0.65, "#bdfff3");
    glow.addColorStop(1, "#10b39a00");
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.bezierCurveTo(control.x, control.y, bend.x, bend.y, end.x, end.y);
    for (const [size, alpha] of [
      [compact ? 16 : 30, 0.05],
      [compact ? 9 : 16, 0.11],
      [5, 0.22],
      [1.2, 0.62],
    ]) {
      ctx.lineWidth = size;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = glow;
      ctx.stroke();
    }
    // Uma segunda dobra acompanha a onda da Hero até a lateral do vidro.
    const fold = (t: number, offset = 0) =>
      end.y + h * 0.058 * Math.sin(t * 10 - progress * 3 + offset);
    if (!compact && spread > 0) {
      const ribbon = ctx.createLinearGradient(0, 0, end.x, 0);
      ribbon.addColorStop(0, "#10b39a00");
      ribbon.addColorStop(0.42, "#10b39a1c");
      ribbon.addColorStop(0.72, "#33ffcfb0");
      ribbon.addColorStop(0.85, "#bffff3");
      ctx.strokeStyle = ribbon;
      ctx.beginPath();
      ctx.moveTo(0, fold(0));
      for (let j = 1; j <= 64; j++) {
        const t = j / 64;
        ctx.lineTo(t * end.x, fold(t));
      }
      ctx.lineWidth = 9;
      ctx.globalAlpha = 0.11 * spread;
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.54 * spread;
      ctx.stroke();
    }
    for (let i = 0; i < count; i++) {
      const { u, v, size, depth } = dust[i];
      const t = (u + progress * (0.5 + depth)) % 1;
      const point = cubic(start, control, bend, end, t);
      const energy = Math.sin(Math.PI * t);
      const wave = Math.sin(t * 11 - progress * 4 + v * 1.6);
      const drift = energy * (wave * spread * 0.32 + v * (0.08 + size * size));
      const width = (compact ? 13 : 33) * drift;
      ctx.globalAlpha = energy * (0.32 + depth * 0.68);
      ctx.fillStyle =
        size > 0.98 ? brand.peach : size < 0.13 ? brand.white : "#26f7bc";
      const r = 0.38 + depth ** 4 * (compact ? 1.12 : 1.84);
      ctx.beginPath();
      ctx.arc(
        point.x + width,
        point.y + width * Math.sin(41 * u),
        r,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (!compact && spread > 0) {
        const y = fold(t, 0.24 * v);
        ctx.globalAlpha = spread * energy * (0.32 + 0.68 * depth);
        ctx.fillRect(t * end.x, y + 18 * v * size * size, r + 0.36, r + 0.36);
      }
    }
  }
  return { resize, draw };
}
