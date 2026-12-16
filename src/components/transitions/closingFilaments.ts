import { brand } from "@/lib/brand";
import { createRibbonSampler } from "@/lib/particles";
import { sprite } from "../sections/closing/waves";
import { filamentPath, type FilamentLayout } from "./filamentPath";
import { cubic, range, smooth } from "./geometry";

// A mesma curva alimenta o traço, a ponta e a poeira. Só amostramos as
// Béziers quando as caixas mudam, não durante os eventos de rolagem.
function track(knots: ReturnType<typeof filamentPath>) {
  const points: { x: number; y: number; phase: number }[] = [];
  for (let i = 1; i < knots.length; i++) {
    const [p, x, y, u, v] = knots[i - 1];
    const [q, a, b, s, t] = knots[i];
    const count = Math.max(16, Math.ceil(Math.hypot(a - x, b - y) / 2));
    for (let j = i === 1 ? 0 : 1; j <= count; j++) {
      const f = j / count;
      const pt = cubic(
        { x, y },
        { x: x + u, y: y + v },
        { x: a - s, y: b - t },
        { x: a, y: b },
        f,
      );
      points.push({ ...pt, phase: p + (q - p) * f });
    }
  }
  function at(phase: number) {
    let lo = 0,
      hi = points.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (points[m].phase < phase) lo = m;
      else hi = m;
    }
    const a = points[lo],
      b = points[hi],
      t = range(phase, a.phase, b.phase);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, index: lo };
  }
  return { points, at };
}

export function closingFilaments(
  canvas: HTMLCanvasElement,
  layout: FilamentLayout,
  centers: number[],
  still = false,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, floor, focus, button, gutter } = layout;
  const pad = 24;
  const height = Math.ceil(focus + pad * 2);
  const ratio = Math.min(
    devicePixelRatio,
    1.5,
    Math.sqrt(1_500_000 / (width * height)),
  );
  canvas.style.top = -floor - pad + "px";
  canvas.style.height = height + "px";
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.translate(0, pad);
  const scale = Math.min(1, width / 390);
  const routes = centers.map((x, i) => track(filamentPath(layout, x, i === 1)));
  const lights = ["#03efb4", brand.white, brand.peach].map(sprite);
  const beam = (colors: string[]) => {
    const g = ctx.createLinearGradient(0, 0, 0, focus);
    const stops = [
      0,
      0.065,
      (floor - 112) / focus,
      (floor + 30) / focus,
      button / focus,
      1,
    ];
    colors.forEach((color, i) => g.addColorStop(stops[i], color));
    return g;
  };
  // Cada faixa parte do mesmo núcleo. A luz não se soma ao branco do
  // estúdio, ganha contraste nas laterais e se dissipa na trama existente.
  const layers: [number, CanvasGradient][] = [
    [
      15,
      beam([
        "#00e5ac10",
        "#00c99706",
        "#00bf9206",
        "#08ffd10e",
        "#00f7c30c",
        "#10ffcd00",
      ]),
    ],
    [
      8,
      beam([
        "#00f6bf19",
        "#07c58c0b",
        "#00ae880b",
        "#03e9aa18",
        "#07efb81a",
        "#10ffcd00",
      ]),
    ],
    [
      3.6,
      beam([
        "#04fece49",
        "#10b39a14",
        "#10b39a1d",
        "#13ffc23a",
        "#03ffca27",
        "#16ffdb00",
      ]),
    ],
    [
      1.35,
      beam([
        "#00b995",
        "#008966",
        "#008368",
        "#0bffd1",
        "#0cf6c7",
        "#19ffd500",
      ]),
    ],
    [
      0.55,
      beam([
        "#ffffff",
        "#b2ffde50",
        "#7cffce64",
        "#eaffff",
        "#e6fff8",
        "#ffffff00",
      ]),
    ],
  ];
  ctx.lineJoin = ctx.lineCap = "round";
  const dots: {
    phase: number;
    x: number;
    y: number;
    night: number;
    offset: number;
    r: number;
    opacity: number;
    color: number;
  }[] = [];
  const sample = createRibbonSampler((side, u, v, size, alpha) => {
    const phase = 0.1 + 0.85 * u;
    if (phase > 0.244 && phase < 0.51 && size < 0.52) return;
    const { x, y } = routes[side].at(phase);
    const night = smooth(y, floor - 105, floor + 42);
    const spread =
      y < layout.story * 0.77 || y > button ? 10 : Math.min(6, gutter * 0.27);
    dots.push({
      phase,
      x: x + v * spread,
      y,
      night,
      offset: v,
      r: (2 + size * 2.2 + (alpha > 0.9 ? 2.1 : 0)) * scale,
      opacity: 0.47 + alpha * 0.52,
      color: alpha > 0.951 ? 2 : size > 0.9 ? 1 : 0,
    });
  });
  for (let side = 0; side < 2; side++)
    sample(side, 2, Math.round(168 * scale), 1);
  const shine = (
    color: number,
    x: number,
    y: number,
    r: number,
    opacity: number,
  ) => {
    ctx.globalAlpha = opacity;
    ctx.drawImage(lights[color], x - r, y - r, r * 2, r * 2);
  };
  return (p: number) => {
    ctx.clearRect(0, -pad, width, height);
    if (p <= 0) return;
    const charge = smooth(p, 0, 0.098) * (1 - smooth(p, 0.125, 0.35) * 0.44);
    const fade = still ? 0.54 : scale * (1 - 0.18 * smooth(p, 0.95, 1));
    const head = smooth(p, 0.08, 0.12) * (1 - smooth(p, 0.932, 0.955));
    for (const [side, route] of routes.entries()) {
      const x = centers[side];

      shine(0, x, 0, 31, charge * 0.89);
      ctx.globalAlpha = charge * 0.72;
      ctx.drawImage(lights[1], x - 23, -4, 46, 8);
      if (p <= 0.1) {
        shine(1, x, 0, 14, Math.sqrt(charge));
        continue;
      }
      const tip = route.at(p);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let j = 1; j <= tip.index; j++)
        ctx.lineTo(route.points[j].x, route.points[j].y);
      ctx.lineTo(tip.x, tip.y);
      ctx.globalAlpha = fade;
      for (const [width, color] of layers) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width * scale;
        ctx.stroke();
      }
      shine(1, x, 0, 14, Math.sqrt(charge));
      if (head) {
        // Reflexos concentrados logo atrás da ponta em movimento.
        for (let j = 1; j <= 3; j++) {
          const pt = route.at(p - j * 0.0036);
          shine(0, pt.x, pt.y, scale * (10 - j), head * (0.7 - j * 0.14));
        }
        shine(0, tip.x, tip.y, 17 * scale, head * 0.85);
        shine(1, tip.x, tip.y, 7 * scale, head);
      }
    }
    for (const dot of dots) {
      if (dot.phase > p) continue;
      const { x, y, night } = dot;
      const near = 1 - smooth(p - dot.phase, 0, 0.042);
      const shimmer = Math.sin(17 * p + dot.phase * 400 + dot.offset);
      const alpha =
        fade *
        dot.opacity *
        (0.59 + 0.29 * night + 0.12 * shimmer) *
        smooth(p - dot.phase, 0, 0.009);
      const r = dot.r * (0.81 + 0.26 * night + 0.6 * near);
      const drift = y + shimmer * 1.65;
      // No fundo claro alguns grãos recebem um pigmento mais escuro.
      if (dot.color === 0 && night < 1) {
        ctx.fillStyle = brand.deep;
        ctx.globalAlpha = alpha * (1 - night) * 0.88;
        ctx.fillRect(x - r * 0.12, drift - r * 0.12, r * 0.24, r * 0.24);
      }
      shine(dot.color, x, drift, r, alpha);
    }
  };
}
