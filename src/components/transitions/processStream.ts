import { flourTones } from "@/lib/portfolio";
import gsap from "gsap";
import { createRibbonSampler } from "@/lib/particles";
import { brand } from "@/lib/brand";
import { range, smooth, type Point } from "./geometry";
import { sampleChannel } from "./portfolioPath";
import type { palette } from "./portfolioCurrent";

type Layout = {
  width: number;
  pad: number;
  source: Point;
  inlet: Point;
  first: Point;
  gutter: number;
  space: number;
  edge: number;
  nav: { right: number; top: number };
  title: { left: number; bottom: number };
  clearance: number;
  vertical: boolean;
};
type Theme = ReturnType<typeof palette>;
type Band = ReturnType<typeof sampleChannel>;

// Todas as alturas são relativas à junção das seções. A curva contorna
// os nomes dos projetos pela direita e o título do processo pela esquerda.
function route({
  source,
  inlet,
  width,
  gutter,
  space,
  edge,
  clearance,
  vertical,
}: Layout) {
  const right = edge + Math.min(80, (width - edge) * 0.58);
  const bank = { x: right, y: -space - 15 };
  const trough = { x: width * 0.68, y: clearance * 0.37 };
  const crest = { x: width * 0.3, y: -space * 0.245 };
  const side = { x: gutter, y: clearance * 1.31 };
  const spread = (right - trough.x) * 0.54;
  return sampleChannel(
    [
      [
        source,
        { x: source.x + (right - source.x) * 0.66, y: source.y + 8 },
        { x: right, y: source.y + 14 },
        bank,
      ],
      [
        bank,
        { x: right, y: trough.y * 0.48 },
        { x: trough.x + spread, y: trough.y },
        trough,
      ],
      [
        trough,
        { x: width * 0.54, y: trough.y },
        { x: width * 0.43, y: crest.y },
        crest,
      ],
      [
        crest,
        { x: width * 0.15, y: crest.y },
        { x: gutter, y: clearance * 0.15 },
        side,
      ],
      [
        side,
        { x: gutter, y: side.y + (inlet.y - side.y) * 0.4 },
        { x: inlet.x, y: inlet.y - (inlet.y - side.y) * 0.35 },
        inlet,
      ],
    ],
    vertical ? 36 : 56,
  );
}

export function createProcessStream(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const dust: { u: number; v: number; size: number; depth: number }[] = [];
  createRibbonSampler((_, u, v, size, depth) =>
    dust.push({ u, v, size, depth }),
  )(0, 9, 160, 1);
  let layout: Layout,
    path: Band,
    height = 0,
    ratio = 1,
    end = 0;
  let radii: number[] = [];

  function measure(next: Layout) {
    layout = next;
    const { width, pad, first, gutter, clearance, vertical, edge } = layout;
    height = Math.ceil(pad + first.y + 55);
    canvas.style.height = height + "px";
    ratio = Math.min(devicePixelRatio, vertical ? 1 : 1.35, 2400 / width);
    path = route(layout);
    end = path.length - 1;
    radii = path.map(({ y }, i) => {
      const t = i / end;
      const wide = Math.min(1.24, width / 1300);
      const side = Math.min(gutter / 55, wide);
      const rim = Math.min((width - edge) / 90, wide);
      const across =
        wide * (1 - smooth(t, 0.61, 0.77)) + side * smooth(t, 0.61, 0.77);
      const room = 1 - smooth(t, 0.08, 0.19);
      return (
        Math.min(
          across,
          t < 0.4 ? rim + smooth(t, 0.2, 0.4) * wide + room * 0.14 : wide,
          t > 0.5 && t < 0.7 ? Math.max(side, (clearance - y) / 55) : wide,
        ) * smooth(t, 0, 0.105)
      );
    });
  }

  // Na última curva a dispersão segue o próprio SVG medido, sem um
  // segundo traçado do núcleo ou uma estimativa da posição da esfera.
  function connect(svg: SVGPathElement, origin: Point, stop: number) {
    const count = 48;
    path.length = end + 1;
    radii.length = end + 1;
    for (let i = 1; i <= count; i++) {
      const distance = (stop * i) / count;
      const p = svg.getPointAtLength(distance);
      const a = svg.getPointAtLength(distance - 0.5);
      const d = Math.hypot(p.x - a.x, p.y - a.y) || 1;
      path.push({
        x: p.x + origin.x,
        y: p.y + origin.y,
        nx: (a.y - p.y) / d,
        ny: (p.x - a.x) / d,
      });
      radii.push(radii[end] * (1 - smooth(i / count, 0, 0.98)));
    }
  }

  function paint(phase: number, coverage: number, colors: Theme) {
    if (!ctx || !path) return;
    const { width, pad, source, vertical } = layout;
    const w = Math.ceil(width * ratio),
      h = Math.ceil(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(w / width, 0, 0, h / height, 0, (pad * h) / height);
    ctx.clearRect(0, -pad, width, height);
    const fade = smooth(phase, 0.15, 0.235) * (1 - smooth(phase, 0.885, 1));
    const front =
      phase < 0.75
        ? range(phase, 0.15, 0.75) * end
        : end + (path.length - 1 - end) * coverage;
    const limit = Math.floor(front);
    const last = path[limit],
      next = path[limit + 1] ?? last;
    const head = {
      x: last.x + (next.x - last.x) * (front - limit),
      y: last.y + (next.y - last.y) * (front - limit),
    };
    const scale = Math.max(0.57, Math.min(1.2, width / 1250));
    const { fabric, wood, accent, ambient } = colors;

    const gradient = (light: string, dark: string) => {
      const ink = ctx.createLinearGradient(source.x, 0, width * 0.15, 0);
      ink.addColorStop(0, light);
      ink.addColorStop(0.21, dark);
      ink.addColorStop(0.54, brand.primary);
      ink.addColorStop(0.9, "#0ed5ad");
      ink.addColorStop(1, brand.deep);
      return ink;
    };
    const beam = gradient(accent, accent);
    const depth = gradient(
      ambient,
      gsap.utils.interpolate(accent, ambient, 0.8 * fabric),
    );
    const sheen = gradient(brand.white, accent);
    const glow = (
      x: number,
      y: number,
      r: number,
      tone: string,
      power: number,
    ) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tone);
      const rgb = gsap.utils.splitColor(tone).slice(0, 3).join(",");
      g.addColorStop(0.36, "rgba(" + rgb + ",0.39)");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.globalAlpha = fade * power;
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const wave = (t: number, lane: number) => {
      const speed = phase * (5.1 + lane * 1.8);
      const fold = 1 - smooth(t, 0.37, 0.61);
      // Fases defasadas abrem e cruzam os filamentos ao longo das curvas.
      return (
        lane * 8 +
        Math.sin(23 * t - speed + lane * 3.25) * (11 + 7 * fold) +
        Math.cos(32 * t - speed * 1.3 + lane * 1.52) * (6 + fabric * 6) * fold
      );
    };
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const strand = (
      lane: number,
      stroke: CanvasGradient | string,
      thickness: number,
      alpha: number,
      halo = false,
    ) => {
      ctx.beginPath();
      for (let j = 0; j <= limit; j++) {
        const { x, y, nx, ny } = path[j];
        const offset =
          wave(j / end, lane) * radii[j] * smooth(front - j, 0, 11);
        ctx.lineTo(x + offset * nx, y + offset * ny);
      }
      ctx.lineTo(head.x, head.y);
      ctx.lineWidth = thickness * scale;
      ctx.globalAlpha = fade * alpha;
      ctx.strokeStyle = stroke;
      if (halo) ctx.lineWidth *= vertical ? 0.72 : 1;
      ctx.stroke();
    };
    // A luz se concentra sob as dobras em vez de um desfoque no canvas.
    for (let j = 0; j < limit; j += 3) {
      const { x, y, nx, ny } = path[j];
      const w = radii[j];
      if (w < 0.12) continue;
      const drift = wave(j / end, 0.12) * w;
      glow(
        x + drift * nx,
        y + drift * ny,
        67 * w,
        x > width * 0.57 ? accent : "#0ee9be",
        0.16,
      );
    }
    // Camadas difusas de baixa opacidade, sem filtros de tela inteira.
    for (let i = 0; i < 9; i++)
      strand(0.2, beam, 4 + i * 4, 0.08 - i * 0.008, true);
    const strands = vertical ? 14 : 28;
    for (let k = 0; k < strands; k++) {
      const lane = (k / (strands - 1)) * 2 - 1;
      strand(
        lane,
        k % 3 === 0 ? depth : beam,
        1.3 + 2.6 * Math.abs(lane),
        0.055 + 0.115 * (1 - Math.abs(lane)),
      );
    }
    ctx.globalCompositeOperation = "lighter";
    strand(-0.75, depth, 1.6, 0.68);
    strand(-0.52, depth, 0.8, 0.45);
    strand(0.52, beam, 0.74, 0.44);
    strand(0.74, sheen, 0.88, 0.63);
    strand(0.27, beam, 3, 0.68);
    strand(0.24, "#e4fffa", 1.28, 0.95);
    strand(-0.2, sheen, 0.82, 0.68);

    ctx.globalCompositeOperation = "source-over";
    const { nav, title, space, clearance } = layout;
    const n = width < 760 ? 360 : width < 1150 ? 850 : dust.length;
    for (let i = 0; i < n; i++) {
      const { u, v, size, depth: z } = dust[i];
      const t = (u + phase * (0.18 + z * 0.49)) % 1;
      const at = t * (path.length - 1);
      if (at >= front) continue;
      const j = Math.floor(at);
      const a = path[j],
        b = path[j + 1];
      const drift = (wave(at / end, v) + v * size * size * 38) * radii[j];
      const x = a.x + (at - j) * (b.x - a.x) + a.nx * drift;
      const y = a.y + (at - j) * (b.y - a.y) + a.ny * drift;
      const r = (0.42 + z ** 5 * 1.19) * scale * (1 - wood * 0.26);
      // Afastar os pontos soltos das áreas interativas, inclusive a borda
      // superior dos botões e o contorno de foco.
      const room = Math.min(
        Math.max(nav.top - y, y + space, x - nav.right),
        Math.max(clearance - y, y - title.bottom, title.left - x),
      );
      if (room <= 3) continue;
      const opacity =
        (0.23 + z * 0.7) * smooth(front - at, 0, 6) * smooth(room, 3, 10);
      if (z > 0.985)
        glow(
          x,
          y,
          r * 5,
          x > width * 0.57 ? accent : brand.primary,
          opacity * 0.64,
        );
      ctx.globalAlpha = fade * opacity;
      if (size < colors.flour * (1 - smooth(t, 0.14, 0.46)) * 0.55) {
        ctx.fillStyle = flourTones[i % flourTones.length];
        ctx.fillRect(x, y, r * 1.8, r * 1.25);
        continue;
      }
      ctx.fillStyle = z > 0.71 ? brand.white : i % 3 ? beam : depth;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (z > 0.994) {
        ctx.fillRect(x - r * 2.5, y - 0.4, r * 5, 0.8);
        ctx.fillRect(x - 0.4, y - r * 2.5, 0.8, r * 5);
      }
    }
    for (let i = 0; i < (vertical ? 3 : 8); i++) {
      const side = i % 2 ? width : 0;
      const shift = (phase - 0.5) * (35 + 20 * i);
      glow(
        side + (i % 2 ? -1 : 1) * layout.gutter * (0.27 + (i % 3) * 0.2),
        i % 2 ? source.y + shift : layout.clearance * 1.4 - shift,
        scale * (8 + i * 2),
        side ? accent : "#42f4ce",
        0.18,
      );
    }
    for (const p of [source, head]) {
      const color = p.x > width * 0.58 ? accent : "#31ffce";
      glow(p.x, p.y, 46 * scale, color, 0.55);
      glow(p.x, p.y, 17 * scale, color, 0.8);
      glow(p.x, p.y, 6 * scale, brand.white, 1);
    }
  }
  return { measure, connect, paint };
}
