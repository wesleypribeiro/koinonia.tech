// Coordenadas em pixels CSS, relativas ao ponto de contato do metal com o piso.
// Cada nó define o instante da passagem e a tangente comum das duas curvas.
export type FilamentLayout = {
  width: number;
  floor: number;
  gutter: number;
  story: number;
  button: number;
  focus: number;
};
type Knot = [phase: number, x: number, y: number, dx: number, dy: number];

export function filamentPath(
  layout: FilamentLayout,
  origin: number,
  right: boolean,
) {
  const { width, floor, gutter, story, button, focus } = layout;
  const margin = Math.min(gutter, 32);
  const edge = (ratio: number) =>
    right ? width - margin * ratio : margin * ratio;
  const sign = right ? -1 : 1;
  const run = Math.abs(edge(0.5) - origin);
  const reading = floor - story;
  const frame = button - floor;
  const rise = focus - button;
  const knots: Knot[] = [
    [0.1, origin, 0, -sign * run * 0.13, story * 0.29],
    [right ? 0.237 : 0.25, edge(right ? 0.44 : 0.39), story, 0, story * 0.73],
    [
      0.34,
      edge(right ? 0.32 : 0.49),
      story + reading * (right ? 0.22 : 0.26),
      0,
      reading * 0.09,
    ],
    [
      0.45,
      edge(right ? 0.48 : 0.32),
      story + reading * (right ? 0.55 : 0.51),
      0,
      reading * 0.1,
    ],
    [0.55, edge(right ? 0.33 : 0.42), floor - 89, 0, 36],
    [0.633, edge(right ? 1.35 : 1.56), floor + 12, 0, 36],
    [0.728, edge(right ? 0.56 : 0.38), floor + frame * 0.36, 0, frame * 0.13],
    [0.806, edge(right ? 0.38 : 0.52), floor + frame * 0.74, 0, frame * 0.11],
    [0.85, edge(0.65), button + 2, sign * 3, rise * 0.24],
    [
      0.899,
      edge(0.85) + sign * width * 0.125,
      button + rise * 0.82,
      sign * width * 0.073,
      rise * 0.16,
    ],
    [0.95, width * 0.5, focus, sign * width * 0.115, 0],
  ];
  return knots;
}
