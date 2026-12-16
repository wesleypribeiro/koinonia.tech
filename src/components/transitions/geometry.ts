export type Point = { x: number; y: number };

export function range(value: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}

export function smooth(value: number, from: number, to: number) {
  const t = range(value, from, to);
  return t * t * (3 - 2 * t);
}

export function cubic(
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  t: number,
): Point {
  const s = 1 - t;
  const weights = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
  return {
    x:
      a.x * weights[0] + b.x * weights[1] + c.x * weights[2] + d.x * weights[3],
    y:
      a.y * weights[0] + b.y * weights[1] + c.y * weights[2] + d.y * weights[3],
  };
}

// Sem pinning, o instante em que o conteúdo aparece depende da altura da tela.
// Os marcos de 65% e 85% coincidem com a chegada do cabeçalho e da grade.
export function choreography(
  distance: number,
  viewport: number,
  heading: number,
  grid: number,
) {
  const title = Math.min(
    distance * 0.46,
    Math.max(distance * 0.24, heading + viewport * 0.1),
  );
  const cards = Math.min(
    distance * 0.74,
    Math.max(title + distance * 0.13, grid + viewport * 0.1),
  );
  return (scroll: number) =>
    0.65 * range(scroll, 0, title) +
    0.2 * range(scroll, title, cards) +
    0.15 * range(scroll, cards, distance);
}
