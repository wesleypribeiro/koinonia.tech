import gsap from "gsap";
import { brand } from "@/lib/brand";
import { createRibbonSampler } from "@/lib/particles";
import { flourTones, type PortfolioProject } from "@/lib/portfolio";
import { smooth } from "./geometry";
import { channels, sampleChannel, type Channel } from "./portfolioPath";

export function palette(project: PortfolioProject) {
  return {
    accent: project.accent,
    flour: Number(project.current === "flour"),
    ambient: project.ambient,
    fabric: Number(project.current === "fabric"),
    wood: Number(project.current === "wood"),
  };
}
type Palette = ReturnType<typeof palette>;
type Band = ReturnType<typeof sampleChannel>;

export function createCurrent(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const dust: { u: number; v: number; size: number; depth: number }[] = [];
  const sample = createRibbonSampler((_, u, v, size, depth) =>
    dust.push({ u, v, size, depth }),
  );
  sample(0, 8, 150, 1);
  let path: Band, feeder: Band, bounds: Channel;
  let height = 0,
    bufferWidth = 0,
    bufferHeight = 0;
  function measure(layout: Channel, h: number) {
    bounds = layout;
    height = h;
    const curves = channels(layout);
    const steps = layout.mobile ? 32 : 43;
    path = sampleChannel(curves.path, steps);
    // No celular, o ramo da sacola percorre uma lateral inteira do card.
    feeder = sampleChannel(curves.feeder, layout.mobile ? 84 : steps);
    const ratio = Math.min(devicePixelRatio, layout.mobile ? 1 : 1.4);
    bufferWidth = Math.ceil(layout.width * ratio);
    bufferHeight = Math.ceil(h * ratio);
  }

  function paint(phase: number, colors: Palette) {
    if (!ctx || !path) return;
    const { mobile, width, banner, controls } = bounds;
    // Aloca o bitmap somente quando a corrente chega perto da tela.
    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
      ctx.setTransform(bufferWidth / width, 0, 0, bufferHeight / height, 0, 0);
    }
    const mix = smooth(phase, 0.53, 0.8);
    const tone = gsap.utils.interpolate(brand.primary, colors.accent, mix);
    const shade = gsap.utils.interpolate(brand.deep, colors.ambient, mix);
    const size = mobile ? 0.48 : Math.min(1.12, banner.width / 1200);
    const count = mobile ? 300 : width < 1100 ? 750 : 1200;
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    function ribbon(c: CanvasRenderingContext2D, line: Band, branch: boolean) {
      const front = smooth(phase, branch ? 0.24 : 0.2, branch ? 0.57 : 0.775);
      if (front === 0) return;
      const length = line.length - 1;
      const limit = Math.min(length, Math.ceil(front * length));
      const start = line[0];
      const end = line[length];
      const paint = c.createLinearGradient(start.x, start.y, end.x, end.y);
      const highlight = c.createLinearGradient(start.x, start.y, end.x, end.y);
      highlight.addColorStop(0, "#ffffff00");
      highlight.addColorStop(0.08, brand.white);
      highlight.addColorStop(0.88, brand.white);
      highlight.addColorStop(1, "#ffffff00");
      paint.addColorStop(0, "#16d29800");
      paint.addColorStop(0.13, "#16d298");
      paint.addColorStop(0.34, "#12c397");
      paint.addColorStop(
        0.58,
        branch
          ? brand.primary
          : gsap.utils.interpolate(brand.primary, tone, 0.53),
      );
      if (!branch) {
        // O fio azul acompanha a dobra antes do trecho vermelho.
        paint.addColorStop(
          0.72,
          gsap.utils.interpolate(
            gsap.utils.interpolate(brand.primary, tone, 0.82),
            shade,
            colors.fabric * mix,
          ),
        );
      }
      paint.addColorStop(0.81, branch ? brand.primary : tone);
      paint.addColorStop(0.95, branch ? "#14bd9c" : tone);
      paint.addColorStop(1, "#ffffff00");
      const power = (branch ? 0.62 : 1) * smooth(front, 0, 0.16);
      const wide = size * (branch ? 0.7 : 1);
      // Reserva espaço para o título, o contador e o anel de foco das setas.
      const available = (x: number, y: number) =>
        Math.max(
          x - controls.right - 6,
          (mobile ? bounds.title : controls.top) - y - 9,
          y - banner.top + 12,
        );
      const breadth = (t: number) => {
        const point = line[Math.round(t * length)];
        const room = available(point.x, point.y);
        return Math.max(
          0,
          Math.min(room / 50, wide * (0.6 + 0.4 * Math.sin(Math.PI * t))),
        );
      };
      const sway = (t: number, v: number) => {
        const wave = Math.sin(t * 14 + v * 1.4 - phase * 6);
        return v * 14 + wave * (6 + colors.fabric * 5 * mix);
      };
      const glow = c.createRadialGradient(
        start.x,
        start.y,
        0,
        start.x,
        start.y,
        56 * wide,
      );
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.14, "#6dffde");
      glow.addColorStop(1, "#10b39a00");
      c.globalAlpha = 0.65 * power;
      c.fillStyle = glow;
      c.fillRect(
        start.x - 58 * wide,
        start.y - 58 * wide,
        116 * wide,
        116 * wide,
      );

      // A densidade depende da distância entre amostras. A luz afina nas
      // pontas e acompanha a curva sem filtros nem bordas de traços largos.
      const accent = gsap.utils.interpolate("#00cb85", tone);
      const tint = gsap.utils.interpolate(tone, shade);
      for (let i = 1; i < limit; i++) {
        const t = i / length;
        const { x, y } = line[i];
        const stride = Math.hypot(x - line[i - 1].x, y - line[i - 1].y);
        const radius = Math.min(available(x, y), 62 * wide);
        if (radius < 2) continue;
        const light = c.createRadialGradient(x, y, 0, x, y, radius);
        const color = branch
          ? "#10b39a"
          : t < 0.68
            ? accent(smooth(t, 0.36, 0.68))
            : tint(smooth(t, 0.68, 0.94) * (0.33 + 0.47 * colors.fabric));
        const rgb = gsap.utils.splitColor(color).slice(0, 3).join(",");
        light.addColorStop(0, color);
        light.addColorStop(0.16, "rgba(" + rgb + ",0.63)");
        light.addColorStop(0.33, "rgba(" + rgb + ",0.23)");
        light.addColorStop(0.58, "rgba(" + rgb + ",0.065)");
        light.addColorStop(1, "rgba(" + rgb + ",0)");
        c.globalAlpha =
          power *
          Math.min(0.5, (1.35 * stride) / radius) *
          smooth(front - t, 0, 0.13);
        c.fillStyle = light;
        c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
      }
      for (let k = -3; k <= 3; k++) {
        c.beginPath();
        for (let j = 0; j <= limit; j++) {
          const point = line[j],
            t = j / length;
          const offset = sway(t, k / 3) * breadth(t);
          c.lineTo(point.x + offset * point.nx, point.y + offset * point.ny);
        }
        c.lineWidth = (k === 1 ? 1.9 : 1) * size;
        c.strokeStyle = k % 2 === 0 ? paint : highlight;
        c.globalAlpha = power * (k === 1 ? 0.94 : 0.42);
        c.stroke();
      }
      const n = branch ? count / 4 : count;
      for (let i = 0; i < n; i++) {
        const { u, v, size: radius, depth } = dust[i];
        const t = (u + phase * (0.38 + depth * 0.58)) % 1;
        if (t >= front) continue;
        const f = t * length,
          j = Math.floor(f);
        const a = line[j],
          b = line[j + 1];
        const drift = (sway(t, v) + v * radius ** 2 * 29) * breadth(t);
        const x = a.x + (b.x - a.x) * (f - j) + drift * a.nx;
        const y = a.y + (b.y - a.y) * (f - j) + drift * a.ny;
        const r =
          (0.54 + depth ** 5 * 1.56) *
          (mobile ? 0.68 : 1) *
          (1 - colors.wood * 0.24 * mix);
        c.globalAlpha =
          power * (0.28 + 0.71 * depth) * smooth(front - t, 0, 0.055);
        if (
          !branch &&
          radius < colors.flour * mix * smooth(t, 0.5, 0.83) * 0.55
        ) {
          c.fillStyle = flourTones[i % flourTones.length];
          c.fillRect(x, y, r * 1.8, r * 1.25);
          continue;
        }
        c.fillStyle =
          depth > 0.6
            ? brand.white
            : t > 0.54 && !branch && radius < 0.32
              ? shade
              : paint;
        if (depth > 0.989) {
          c.fillRect(x - 0.5, y - r * 2, 1, r * 4);
          c.fillRect(x - r * 2, y - 0.5, r * 4, 1);
        }
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }
    ribbon(ctx, feeder, true);
    ribbon(ctx, path, false);
  }
  return { measure, paint };
}
