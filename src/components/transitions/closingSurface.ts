import { brand } from "@/lib/brand";
import { closingHeight, createRibbonSampler } from "@/lib/particles";
import { sprite } from "../sections/closing/waves";
import { cubic, smooth, type Point } from "./geometry";

type Surface = {
  width: number;
  floor: number;
  waveTop: number;
  waveHeight: number;
  size: number;
  compact: boolean;
  stacked: boolean;
};

// As extensões terminam na primeira dobra de cada lado da trama de contato.
// O eixo y é relativo ao piso da escultura, mesmo quando há texto sob ela.
function path(
  { width, floor, waveTop, waveHeight, stacked, size }: Surface,
  side: number,
  x: number,
) {
  const edge = side ? width : 0;
  const sign = side ? -1 : 1;
  const u = stacked ? 0.045 : 0.038;
  const tip = {
    x: edge + (sign * width * u) / 2,
    y: waveTop + waveHeight * closingHeight(u, 0, side ? 3 : 0),
  };
  const margin = Math.min(width * (stacked ? 0.023 : side ? 0.024 : 0.047), 80);
  const lane = edge + sign * margin;
  const start = { x, y: 0 };
  const bend = {
    x: lane,
    y: stacked ? size * 0.19 : floor - (side ? floor * 0.08 : floor * 0.055),
  };
  const segment = (t: number) => {
    const turn = stacked ? 0.31 : 0.74;
    if (t < turn) {
      const dip = stacked
        ? size * 0.15
        : floor + Math.min(78, width * (side ? 0.013 : 0.055));
      return cubic(
        start,
        {
          x: x - sign * size * 0.025,
          y: dip * (stacked ? 0.72 : side ? 0.78 : 1),
        },
        {
          x: lane + sign * Math.abs(x - lane) * (stacked ? 0.23 : 0.32),
          y: dip,
        },
        bend,
        t / turn,
      );
    }
    return cubic(
      bend,
      {
        x: edge + sign * margin * 0.12,
        y: bend.y + (stacked ? size * 0.14 : -margin * 0.31),
      },
      { x: edge + sign * margin * 0.04, y: tip.y - waveHeight * 0.082 },
      tip,
      (t - turn) / (1 - turn),
    );
  };
  // Pré-calcula a curva e suas normais apenas quando a geometria muda.
  const track = Array.from({ length: 201 }, (_, i) => segment(i / 200));
  const normals = track.map((_, i) => {
    const a = track[Math.max(i - 1, 0)],
      b = track[Math.min(200, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (a.y - b.y) / len, y: (b.x - a.x) / len };
  });
  return (t: number, v: number, phase: number): Point => {
    const i = Math.min(199, Math.floor(t * 200)),
      f = t * 200 - i;
    const a = track[i],
      b = track[i + 1];
    const spread = stacked ? (t < 0.3 ? 7 : 3) : Math.min(34, width * 0.022);
    const ripple = Math.sin(14 * t + v * 2.4 + phase + side);
    const d =
      spread *
      (side && !stacked ? 0.67 : 1) *
      (1 - 0.7 * smooth(t, 0.6, 0.82)) *
      Math.sin(t * Math.PI) ** 0.6 *
      (v * (0.65 + 0.35 * Math.sin(11 * t + side)) + 0.33 * ripple);
    return {
      x: a.x + (b.x - a.x) * f + normals[i].x * d,
      y: a.y + (b.y - a.y) * f + normals[i].y * d,
    };
  };
}

// Pequena textura local, rasterizada uma vez. A luz espalha-se mais na base
// do reflexo e os pontos quentes se concentram no lado que recebe luz.
function reflection(
  radius: number,
  depth: number,
  compact: boolean,
  lights: HTMLCanvasElement[],
) {
  const tile = document.createElement("canvas");
  tile.width = Math.ceil(radius * 4);
  tile.height = Math.ceil(depth + 8);
  const ctx = tile.getContext("2d")!;
  const center = tile.width / 2;
  ctx.save();
  ctx.translate(center, 4);
  ctx.scale(radius * 1.42, depth);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  glow.addColorStop(0, "#00a87cdb");
  glow.addColorStop(0.55, "#00be8850");
  glow.addColorStop(1, "#00c19000");
  ctx.fillStyle = glow;
  ctx.fillRect(-1, 0, 2, 1);
  ctx.restore();
  ctx.globalCompositeOperation = "lighter";
  const field = createRibbonSampler((_, u, v, size, alpha) => {
    const warm = v < -0.31 || size > 0.94;
    const x = center + v * radius * (0.24 + 1.75 * Math.sqrt(u));
    const y = 4 + u * depth;
    const r =
      (size > 0.978 ? 11 : 1.75 + size * 2.8) *
      (compact ? 0.78 : 1) *
      (warm ? 1.24 : 1);
    ctx.globalAlpha = (1 - smooth(u, 0.3, 1)) * (0.42 + 0.58 * alpha);
    ctx.drawImage(
      lights[warm ? 1 : alpha > 0.8 ? 2 : 0],
      x - r,
      y - r,
      r * 2,
      r * 2,
    );
  });
  field(0, compact ? 9 : 24, compact ? 46 : 100, 1);
  const fade = ctx.createLinearGradient(0, 0, 0, depth);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(0.09, "black");
  fade.addColorStop(0.7, "black");
  fade.addColorStop(1, "transparent");
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, tile.width, tile.height);
  return tile;
}

export function closingSurface(
  canvas: HTMLCanvasElement,
  geo: Surface,
  centers: number[],
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, compact, floor, stacked, size, waveTop, waveHeight } = geo;
  const height = Math.ceil(waveTop + waveHeight * 0.36 + 36);
  const ratio = Math.min(devicePixelRatio, compact ? 1 : 1.4, 2200 / width);
  canvas.style.top = -floor + "px";
  canvas.style.height = height + "px";
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.scale(ratio, ratio);
  const lights = ["#18ffc9", brand.peach, brand.white].map(sprite);
  const paths = centers.map((x, i) => path(geo, i, x));
  const depth = stacked ? size * 0.145 : Math.min(size * 0.32, floor * 1.25);
  const fade = ctx.createLinearGradient(
    0,
    waveTop,
    0,
    waveTop + waveHeight * 0.22,
  );
  fade.addColorStop(0, "#56ffd0");
  fade.addColorStop(1, "#56ffd000");
  const tile = reflection(size * 0.108, depth, compact, lights);
  const particles: {
    side: number;
    u: number;
    v: number;
    r: number;
    alpha: number;
    color: number;
    speed: number;
  }[] = [];
  const sample = createRibbonSampler((side, u, v, size, alpha, dust) => {
    const warm = (alpha * 23.7 + size * 3.4) % 1 < 0.24;
    particles.push({
      side,
      u,
      v: v * (dust ? 1.48 : 0.82),
      r: (size > 0.964 ? 11 : 2 + size * 2.75) * (compact ? 0.78 : 1),
      alpha: 0.35 + alpha * 0.64,
      color: warm ? 1 : size > 0.83 ? 2 : 0,
      speed: 0.045 + 0.085 * alpha,
    });
  });
  for (let side = 0; side < 2; side++) {
    const count = stacked ? 45 : compact ? 86 : side ? 83 : 145;
    sample(side, compact ? 3 : 7, count, 0);
    sample(side, compact ? 2 : 5, count, 1);
  }
  return (p: number) => {
    ctx.clearRect(0, 0, width, height);
    const light = smooth(p, 0.135, 0.33) * (1 - smooth(p, 0.8, 1) * 0.38);
    if (!light) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = light;
    for (const x of centers)
      ctx.drawImage(
        tile,
        x - tile.width / 2,
        -4,
        tile.width,
        4 + tile.height * (0.52 + light * 0.48),
      );
    // A cintilação quente fica concentrada na borda iluminada dos discos.
    ctx.globalCompositeOperation = "lighter";
    for (const x of centers) {
      const r = size * 0.057;
      const y = depth * (0.15 + 0.1 * smooth(p, 0.19, 0.4));
      ctx.drawImage(lights[1], x - 1.95 * r, y - r, 2 * r, 2 * r);
    }
    const reach = smooth(p, 0.28, 0.59);
    if (!reach) return;
    const phase = p * 6;
    const threads = stacked ? 3 : compact ? 5 : 7;
    for (const route of paths) {
      for (let i = 0; i < threads; i++) {
        const v = (i / (threads - 1)) * 2 - 1;
        ctx.beginPath();
        for (let j = 0; j <= 100 * reach; j++) {
          const pt = route(j / 100, v, phase);
          ctx.lineTo(pt.x, pt.y);
        }
        ctx.globalAlpha = light * (1 - 0.52 * Math.abs(v)) * 0.52;
        ctx.strokeStyle = i === 1 ? brand.peach + "8c" : fade;
        ctx.lineWidth = 0.75;
        ctx.stroke();
        if (!v) {
          ctx.globalAlpha = 0.09 * light;
          ctx.lineWidth = compact ? 4 : 13;
          ctx.stroke();
        }
      }
    }
    for (const dot of particles) {
      const t = (dot.u + dot.speed * phase) % 1;
      if (t > reach) continue;
      const { x, y } = paths[dot.side](t, dot.v, phase);
      const r = dot.r;
      ctx.globalAlpha =
        light * dot.alpha * (1 - smooth(t, reach - 0.085, reach));
      ctx.drawImage(lights[dot.color], x - r, y - r, 2 * r, 2 * r);
    }
  };
}
