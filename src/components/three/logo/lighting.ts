import { Vector2, Vector3 } from "three";
import { symbol } from "../../../lib/brand";

// Coordenadas locais da malha, antes de aplicar a inclinação e a escala da cena.
const local = (x: number, y: number) =>
  new Vector2(x - symbol.center[0], symbol.center[1] - y);
const points = symbol.nodes.map(([x, y]) => local(x, y));
const joint = local(170, 245);
const routes = [
  [0, 3],
  [1, 2],
  [2, 0],
  [3, 1],
] as const;

export function createLighting() {
  const uniforms = {
    pointer: { value: new Vector2() },
    beam: { value: new Vector3() },
    arrival: { value: new Vector3() },
    strip: { value: 500 },
  };
  let nextPulse = 2.4,
    nextStrip = 5.6,
    route = 0;
  function update(t: number, x: number, y: number, high: boolean) {
    uniforms.pointer.value.set(x, -y);
    if (t > nextPulse + 3.1) {
      nextPulse += 6.8 + 1.7 * Math.sin(t * 0.43);
      route = (route + 1) % routes.length;
    }
    const age = t - nextPulse;
    const [from, to] = routes[route];
    const a = points[from],
      b = points[to];
    const progress = Math.max(0, Math.min(1, age / 2));
    const start = progress < 0.42 ? a : joint,
      end = progress < 0.42 ? joint : b;
    const k = progress < 0.42 ? progress / 0.42 : (progress - 0.42) / 0.58;
    const strength = Math.sin(progress * Math.PI);
    uniforms.beam.value.set(
      start.x + (end.x - start.x) * k,
      start.y + (end.y - start.y) * k,
      strength,
    );
    const dt = (age - 1.86) / (age < 1.86 ? 0.21 : 0.48);
    uniforms.arrival.value.set(b.x, b.y, Math.exp(-dt * dt));
    if (high) {
      if (t > nextStrip + 3.8) nextStrip += 11.5 + 2.3 * Math.cos(t * 0.37);
      uniforms.strip.value = Math.max(
        -330,
        Math.min(330, (t - nextStrip) * 174 - 330),
      );
    }
  }
  return { uniforms, update };
}
