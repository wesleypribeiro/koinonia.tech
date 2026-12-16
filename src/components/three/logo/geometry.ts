import { SphereGeometry, Shape, ExtrudeGeometry, Vector2 } from "three";
import { symbol } from "../../../lib/brand";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Coordenadas e espessuras em unidades do viewBox de public/branding/simbolo_color.svg.
// A haste intercepta os outros traços. Uma única silhueta evita faces coplanares.
const { nodes, center } = symbol;
function point(x: number, y: number) {
  return new Vector2(x - center[0], center[1] - y);
}

function circuit(bevel: number) {
  const r = symbol.stroke / 2 - bevel;
  const top = point(170, 135),
    bottom = point(170, 355),
    joint = point(170, 245);
  const up = point(325, 125),
    down = point(345, 345);
  const u = up.clone().sub(joint).normalize(),
    d = down.clone().sub(joint).normalize();
  const offset = (p: Vector2, dir: Vector2, sign: number) =>
    new Vector2(p.x - sign * dir.y * r, p.y + sign * dir.x * r);
  const meet = (v: Vector2, sign: number) => {
    const p = offset(joint, v, sign);
    return p.addScaledVector(v, (joint.x + r - p.x) / v.x);
  };
  const a = offset(joint, u, -1),
    b = offset(joint, d, 1);
  const inner = a
    .clone()
    .addScaledVector(u, b.clone().sub(a).cross(d) / u.cross(d));
  const s = new Shape();
  s.moveTo(top.x - r, top.y);
  s.absarc(top.x, top.y, r, Math.PI, 0, true);
  for (const p of [
    meet(u, 1),
    offset(up, u, 1),
    offset(up, u, -1),
    inner,
    offset(down, d, 1),
    offset(down, d, -1),
    meet(d, -1),
  ])
    s.lineTo(p.x, p.y);
  s.absarc(bottom.x, bottom.y, r, 0, -Math.PI, true);
  s.closePath();
  return s;
}

// Conversão dos dois comandos A (arcos circulares menores) em faixas de ponta redonda.
function arc(
  start: Vector2,
  end: Vector2,
  radius: number,
  sign: number,
  half: number,
) {
  const chord = end.clone().sub(start);
  const mid = start.clone().lerp(end, 0.5);
  const c = mid.addScaledVector(
    new Vector2(-chord.y, chord.x).normalize(),
    sign * Math.sqrt(radius ** 2 - chord.lengthSq() / 4),
  );
  const a = start.clone().sub(c).angle(),
    b = end.clone().sub(c).angle();
  const s = new Shape();
  s.absarc(c.x, c.y, radius + half, a, b, sign < 0);
  s.absarc(end.x, end.y, half, b, b + sign * Math.PI, sign < 0);
  s.absarc(c.x, c.y, radius - half, b, a, sign > 0);
  s.absarc(start.x, start.y, half, a + sign * Math.PI, a, sign < 0);
  return s;
}

export function makeMark(high: boolean) {
  function solid(shapes: Shape[], depth: number, bevel: number) {
    return new ExtrudeGeometry(shapes, {
      depth,
      curveSegments: high ? 42 : 20,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: high ? 4 : 2,
    }).translate(0, 0, -depth / 2);
  }
  const orbs = nodes.map(([x, y]) => {
    const p = point(x, y);
    const segments = high ? 56 : 30;
    return new SphereGeometry(symbol.radius, segments, segments / 2).translate(
      p.x,
      p.y,
      4,
    );
  });
  const spheres = mergeGeometries(orbs);
  orbs.forEach((g) => g.dispose());
  const half = symbol.arcStroke / 2 - 2;
  const arcs = solid(
    [
      arc(point(125, 90), point(112, 390), 185, 1, half),
      arc(point(383, 162), point(390, 325), 180, -1, half),
    ],
    10,
    2,
  );
  return { spheres, arcs, links: solid([circuit(3)], 16, 3) };
}
