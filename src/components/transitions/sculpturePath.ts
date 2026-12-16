import { cubic, type Point } from "./geometry";

export type Frame = {
  left: number;
  right: number;
  top: number;
  headerBottom: number;
  titleRight: number;
  copy: Pick<DOMRect, "left" | "right" | "top" | "bottom">[];
  mobile: boolean;
  vertical: boolean;
  unit: number;
};
type Route = ReturnType<typeof sample>;
export type Origin = {
  route: Route;
  seam: number;
  radius: number;
  unit: number;
  mobile: boolean;
};

// Os controles de cada nó são relativos à escala local do SVG. A distância
// acumulada evita acelerações nas mudanças de curva.
type Knot = [number, number, number, number];
function sample(knots: Knot[]) {
  const points: Point[] = [];
  const lengths: number[] = [];
  let length = 0;
  for (let i = 1; i < knots.length; i++) {
    const [x, y, u, v] = knots[i - 1],
      [a, b, s, t] = knots[i];
    for (let j = points.length ? 1 : 0; j <= 40; j++) {
      const p = cubic(
        { x, y },
        { x: x + u, y: y + v },
        { x: a - s, y: b - t },
        { x: a, y: b },
        j / 40,
      );
      const last = points.at(-1);
      if (last) length += Math.hypot(p.x - last.x, p.y - last.y);
      points.push(p);
      lengths.push(length);
    }
  }
  return {
    length,
    knot: (index: number) => lengths[index * 40] / length,
    d: points.map((p, i) => (i ? "L" : "M") + p.x + " " + p.y).join(""),
    at(t: number) {
      const distance = Math.max(0, Math.min(t, 1)) * length;
      let low = 0,
        high = lengths.length - 1;
      while (high - low > 1) {
        const m = (low + high) >> 1;
        if (lengths[m] < distance) low = m;
        else high = m;
      }
      const a = points[low],
        b = points[high];
      const f = (distance - lengths[low]) / (lengths[high] - lengths[low] || 1);
      return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    },
  };
}

export function flight(i: number, point: Point, target: Point, frame: Frame) {
  const { left, right, top, copy, unit, vertical, mobile } = frame;
  const { x, y } = point;
  const { x: tx, y: ty } = target;
  const knots: Knot[] = [];
  const lower = i === 2 || i === 3;

  if (mobile && vertical) return mobileFlight(i, point, target, frame);
  if (vertical) {
    // A coluna das esferas é a única faixa livre até o fim da lista.
    const lane = left + (x - left) * (0.32 + i * 0.11);
    const span = Math.min((top - y) * 0.22, 46 * unit);
    knots.push([x, y, -span * 0.26, span], [lane, top - 46 * unit, 0, span]);
    knots.push([Math.max(130, tx - 210), top + (i - 2) * 10 * unit, 194, 26]);
  } else {
    // Passagens livres entre as caixas de texto das etapas 01, 03 e 05.
    const before = i < 2 ? copy[0] : copy[2];
    const after = i < 2 ? copy[2] : copy[4];
    const lane =
      i === 4
        ? (copy[4].right + right) * 0.5
        : before.right + (after.left - before.right) * (i % 2 ? 0.76 : 0.26);
    const safe = Math.min(before.top, after.top);
    const rise = Math.max(0, safe - y);
    knots.push(
      [x, y, (lane - x) * 0.22, rise * 0.38],
      [lane, safe - 19 * unit, 0, rise * 0.38],
    );
    const bend = Math.max(before.bottom, after.bottom) + 18 * unit;
    knots.push([
      lane + (tx - lane) * 0.045,
      bend,
      Math.min(95, (tx - lane) * 0.12),
      Math.min(88, (bend - safe) * 0.42),
    ]);
  }

  if (lower) {
    const side = i === 2 ? (vertical && !mobile ? 186 : 130) : 1124;
    knots.push(
      [side, 425, i === 2 ? -36 : 36, 166],
      [side, 740, 0, 140],
      [tx, ty, (tx - side) * 0.45, 48],
    );
  } else if (i === 4) {
    // Começa na extremidade polida e segue o arco direito da escultura.
    knots.push([1072, 371, -45, 64], [1157, 640, 0, 94], [1089, 883, -42, 78]);
  } else {
    const prev = knots.at(-1)!;
    const sign = prev[0] < tx ? 1 : -1;
    if (!vertical) {
      const dx = tx - prev[0],
        dy = ty - prev[1];
      knots.push([
        prev[0] + dx * 0.56,
        prev[1] + dy * (i ? 0.51 : 0.43),
        dx * 0.22,
        dy * 0.055,
      ]);
    }
    knots.push([
      tx,
      ty,
      sign * Math.min(mobile ? 100 : 28, Math.abs(prev[0] - tx) * 0.18),
      Math.min(206, (ty - prev[1]) * 0.51),
    ]);
  }
  return sample(knots);
}

// As etapas ficam à direita da fibra, mas o título de Sobre deixa a maior
// passagem à direita. A curva atravessa a faixa livre entre os dois textos.
function mobileFlight(i: number, { x, y }: Point, target: Point, frame: Frame) {
  const { left, right, top, unit, headerBottom, titleRight, copy } = frame;
  const width = right - left;
  const lane = left + (copy[4].left - left) * [0.35, 0.7, 0.39, 0.64, 0.45][i];
  const gap = top - copy[4].bottom;
  const turn = top - gap * 0.48;
  const rim =
    right -
    Math.max(15 * unit, Math.min(36 * unit, (right - titleRight) * 0.54));
  const rise = Math.min((turn - y) * 0.31, 68 * unit);
  const side = i % 2 ? 1 : -1;
  const knots: Knot[] = [
    [x, y, side * rise * 0.28, rise],
    [lane, turn, 0, Math.min(rise, gap * 0.32)],
    [
      left + width * (0.44 + 0.027 * i),
      top + (i - 1) * 8 * unit,
      width * 0.21,
      -side * unit * 16,
    ],
    [rim - 24 * unit, top + 82 * unit, 24 * unit, 27 * unit],
    [rim, headerBottom - 51 * unit, 0, 22 * unit],
    [rim - 4 * unit, headerBottom, -6 * unit, 16 * unit],
  ];
  const { x: tx, y: ty } = target;
  if (i === 4) {
    knots.push(
      [1270, 257, -84, 74],
      [1072, 371, 2, 60],
      [1157, 640, 0, 96],
      [1089, 883, -42, 78],
    );
  } else {
    if (i === 0) knots.push([850, 50, -155, 0]);
    if (i === 2) knots.push([818, 192, -180, 86], [248, 646, -24, 195]);
    if (i === 3) knots.push([822, 406, -78, 175], [836, 811, 33, 115]);
    knots.push([tx, ty, i === 2 ? 126 : i === 3 ? 64 : -90, i === 1 ? 40 : 92]);
  }
  return sample(knots);
}

// Até a saída do título (nó 5) as esferas mantêm distância entre si.
// Os últimos trechos têm comprimentos diferentes, por isso a interpolação
// cúbica conserva a velocidade na junção e chega ao metal em repouso.
export const release = [0, 0.024, 0.05, 0.078, 0.103];
export const dock = [0.853, 0.777, 0.817, 0.728, 0.91];

export function mobileTravel(route: Route, i: number, p: number) {
  const start = release[i] + 0.021;
  const turn = [0.67, 0.619, 0.563, 0.502, 0.437][i];
  const end = dock[i];
  const bend = route.knot(5);
  const speed = bend / (turn - start - 0.021);
  if (p <= start) return 0;
  if (p < start + 0.042) return (speed * (p - start) ** 2) / 0.084;
  if (p < turn) return speed * (p - start - 0.021);
  if (p >= end) return 1;
  const segment = (
    from: number,
    to: number,
    a: number,
    b: number,
    v: number,
    w: number,
  ) => {
    const t = (p - from) / (to - from);
    return (
      a +
      (b - a) * t * t * (3 - 2 * t) +
      (to - from) * t * (1 - t) * ((1 - t) * v - t * w)
    );
  };
  if (i === 4) {
    const tip = route.knot(7);
    const along = (1 - tip) / (end - 0.65);
    return p < 0.65
      ? segment(
          turn,
          0.65,
          bend,
          tip,
          Math.min(speed, (2.3 * (tip - bend)) / (0.65 - turn)),
          along,
        )
      : segment(0.65, end, tip, 1, along, 0);
  }
  return segment(
    turn,
    end,
    bend,
    1,
    Math.min(speed, (2 * (1 - bend)) / (end - turn)),
    0,
  );
}
