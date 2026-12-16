import { brand } from "@/lib/brand";
import { closingHeight, createRibbonSampler } from "@/lib/particles";
import type { Quality } from "@/lib/performance/quality";

export function sprite(color: string) {
  const image = document.createElement("canvas");
  image.width = image.height = 40;
  const ctx = image.getContext("2d")!;
  const glow = ctx.createRadialGradient(20, 20, 0, 20, 20, 20);
  glow.addColorStop(0, brand.white);
  glow.addColorStop(0.14, color);
  glow.addColorStop(0.23, color + "3a");
  glow.addColorStop(0.49, color + "12");
  glow.addColorStop(1, color + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 40, 40);
  return image;
}

export function paintWaves(
  base: HTMLCanvasElement,
  flow: HTMLCanvasElement,
  quality: Quality,
) {
  const width = base.clientWidth,
    height = base.clientHeight;
  const high = quality === "high";
  const ratio = Math.min(devicePixelRatio, high ? 1.5 : 1.15, 2560 / width);
  const scale = Math.min(1.25, Math.max(0.7, width / 1560));
  const still = base.getContext("2d");
  const moving = flow.getContext("2d");
  if (!still || !moving) return;
  for (const ctx of [still, moving]) {
    if (ctx === moving && quality === "eco") {
      flow.width = flow.height = 0;
      continue;
    }
    ctx.canvas.width = Math.round(width * ratio);
    ctx.canvas.height = Math.round(height * ratio);
    ctx.scale(ratio, ratio);
    ctx.globalCompositeOperation = "lighter";
  }

  const sprites = ["#13ffe0", brand.deep, brand.white, brand.peach].map(sprite);
  const points: {
    group: number;
    u: number;
    v: number;
    speed: number;
    size: number;
    opacity: number;
    image: HTMLCanvasElement;
  }[] = [];
  const columns = Math.round(Math.min(width / (high ? 6 : 8), 325));
  const ribbon = createRibbonSampler((group, u, v, size, depth, dust) => {
    const tone = (size * 17.43 + depth * 43.81) % 1;
    const color = tone < 0.65 ? 0 : tone < 0.85 ? 1 : tone < 0.95 ? 2 : 3;
    const image = sprites[color];
    if (!dust) u += ((depth - 0.5) * 0.79) / columns;
    const offset = v * (dust ? 1.65 : 1);
    const front = dust && (depth > 0.96 || (color === 3 && depth > 0.72));
    const focus = (1 - Math.abs(v)) ** 6;
    const radius =
      (front ? 10 + 6 * size : 1.8 + 1.9 * size + 1.4 * depth + 3 * focus) *
      scale;
    const opacity =
      (0.17 + 0.42 * depth + 0.62 * focus) * (color === 2 ? 0.72 : 1);
    const x = width * (group < 3 ? u / 2 : 1 - u / 2);
    const y = height * closingHeight(u, offset, group);
    const r = radius * (1 - 0.57 * u);
    still.globalAlpha = Math.min(
      1,
      opacity * (front ? 2.2 : 0.83 + 0.37 * Math.cos(28 * u + v + group)),
    );
    still.drawImage(image, x - r, y - r, r * 2, r * 2);
    if (front && color === 3) {
      still.drawImage(image, x - r, y - r, r * 2, r * 2);
    }
    if (dust && quality !== "eco" && size > (high ? 0.925 : 0.955)) {
      points.push({
        group,
        u,
        v: offset * 0.55,
        speed: 0.026 + depth * 0.041,
        size: radius * 1.62,
        opacity,
        image,
      });
    }
  });

  // A trama de fundo só é desenhada na entrada ou em mudanças de tamanho/qualidade.
  for (let group = 0; group < 6; group++) {
    ribbon(group, high ? 15 : 9, columns, 0);
    ribbon(group, high ? 6 : 4, columns, 1);
  }

  return (time: number) => {
    moving.clearRect(0, 0, width, height);
    for (const point of points) {
      const u = (point.u + time * point.speed) % 1;
      const x = width * (point.group < 3 ? u / 2 : 1 - u / 2);
      const y = height * closingHeight(u, point.v, point.group);
      const r = point.size * (1 - 0.5 * u);
      moving.globalAlpha = Math.min(
        1,
        point.opacity * (0.97 + 0.25 * Math.sin(time + point.u * 80)),
      );
      moving.drawImage(point.image, x - r, y - r, r * 2, r * 2);
    }
  };
}
