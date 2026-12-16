import { cubic, range, smooth, type Point } from "./geometry";

// O percurso é medido na área útil da tela. Em telas altas, o cabeçalho
// pode entrar na viewport enquanto a grade ainda está inteiramente visível.
export function arrival(progress: number, distance: number, viewport: number) {
  const shown = 1 - ((1 - progress) * distance) / viewport;
  const phase =
    0.2 * range(progress, 0, Math.max(0.06, 1 - (1.15 * viewport) / distance)) +
    0.25 * range(shown, -0.15, 0) +
    0.2 * range(shown, 0, 0.19) +
    0.2 * range(shown, 0.19, 0.52) +
    0.15 * range(shown, 0.52, 1);
  return {
    phase: phase * smooth(progress, 0, 0.18),
    header: smooth(shown, -0.035, 0.105),
    controls: smooth(shown, 0.035, 0.17),
    banner: smooth(shown, 0.135, 0.33),
    copy: smooth(shown, 0.22, 0.48),
    notebook: 1 - (1 - range(shown, 0.19, 0.615)) ** 3,
  };
}

export type Channel = {
  width: number;
  mobile: boolean;
  bag: Point;
  automation: Point;
  title: number;
  controls: { top: number; right: number };
  banner: { top: number; right: number; width: number };
};

type Curve = [Point, Point, Point, Point];

export function channels(layout: Channel) {
  const { width, bag, automation, title, controls, banner, mobile } = layout;
  const outside = controls.right + Math.min((width - controls.right) * 0.6, 48);
  const rim = { x: outside, y: banner.top - (mobile ? 16 : 28) };
  const target = {
    x: banner.right - banner.width * (mobile ? 0.095 : 0.052),
    y: banner.top + Math.min(100, banner.width * 0.075),
  };
  const crest = {
    x: banner.right - banner.width * (mobile ? 0.32 : 0.19),
    y: title - Math.min(90, banner.width * 0.076),
  };
  const basin = {
    x: banner.right - banner.width * (mobile ? 0.63 : 0.43),
    y: title - (mobile ? 68 : 40),
  };
  const path: Curve[] = [];
  const feeder: Curve[] = [];
  if (mobile) {
    // O card seguinte ocupa toda a largura. Contorne-o pelo lado externo.
    const edge = { x: outside, y: automation.y };
    const entry: Curve = [
      automation,
      { x: automation.x, y: basin.y - 48 },
      { x: basin.x, y: basin.y - 40 },
      basin,
    ];
    const join = cubic(...entry, 0.54);
    feeder.push(
      [bag, { x: outside, y: bag.y + 26 }, { x: outside, y: bag.y + 40 }, edge],
      [
        edge,
        { x: outside, y: join.y - 12 },
        { x: join.x + 85, y: join.y - 24 },
        join,
      ],
    );
    const side = { x: outside, y: title + 4 };
    path.push(
      entry,
      [
        basin,
        { x: basin.x, y: basin.y + 55 },
        { x: outside, y: title - 66 },
        side,
      ],
      [side, { x: outside, y: title + 36 }, { x: outside, y: rim.y - 40 }, rim],
    );
  } else {
    const span = banner.width;
    path.push(
      [
        bag,
        { x: bag.x + span * 0.023, y: basin.y - 38 },
        { x: basin.x - span * 0.105, y: basin.y },
        basin,
      ],
      [
        basin,
        { x: basin.x + span * 0.09, y: basin.y },
        { x: crest.x - span * 0.1, y: crest.y },
        crest,
      ],
      [
        crest,
        { x: outside - 7, y: crest.y },
        { x: outside, y: controls.top - 16 },
        rim,
      ],
    );
    feeder.push([
      automation,
      { x: automation.x, y: crest.y - 24 },
      { x: crest.x + span * 0.032, y: crest.y - 38 },
      crest,
    ]);
  }
  path.push([
    rim,
    { x: rim.x, y: target.y - 24 },
    { x: target.x + 28, y: target.y - 10 },
    target,
  ]);
  return { path, feeder };
}

// Cada amostra contém a normal local para que os fios acompanhem as curvas.
export function sampleChannel(curves: Curve[], steps: number) {
  const points: Point[] = [];
  for (const curve of curves) {
    for (let j = 0; j < steps; j++) points.push(cubic(...curve, j / steps));
  }
  points.push(curves[curves.length - 1][3]);
  return points.map((point, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...point, nx: (a.y - b.y) / length, ny: (b.x - a.x) / length };
  });
}
