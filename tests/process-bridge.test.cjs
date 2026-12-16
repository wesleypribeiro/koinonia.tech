const test = require("node:test");
const assert = require("node:assert/strict");
const {
  curve,
  processFrame,
} = require("../src/components/sections/process/process.ts");

test("a corrente chega a Descoberta no instante em que o SVG alcança a primeira esfera", () => {
  for (const [lead, first] of [
    [0.53, 0.154],
    [0.6, 0.126],
    [0.81, 0.208],
  ]) {
    const frame = (p) => processFrame(p, lead, first);
    assert.deepEqual(frame(0), { stage: 0, fiber: 0 });
    assert.deepEqual(frame(lead), { stage: 0.75, fiber: 0 });
    const hit = frame(lead + first * (1 - lead));
    assert.ok(Math.abs(hit.stage - 0.9) < 1e-8);
    assert.ok(Math.abs(hit.fiber - first) < 1e-8);
    assert.deepEqual(frame(1), { stage: 1, fiber: 1 });
    const points = Array.from({ length: 201 }, (_, i) => i / 200);
    const forward = points.map(frame);
    assert.deepEqual(forward, points.reverse().map(frame).reverse());
    forward.slice(1).forEach(({ stage, fiber }, i) => {
      assert.ok(stage >= forward[i].stage && fiber >= forward[i].fiber);
    });
  }
});

test("a curva de entrada desce pela margem e mantém os segmentos entre as esferas", () => {
  const points = [
    { x: -12, y: -115 },
    { x: 110, y: 46 },
    { x: 346, y: 0 },
    { x: 582, y: 46 },
  ];
  const animated = curve(points, false, true);
  const original = curve(points, false);
  const [x1, , , y2, x, y] = animated[0].split(" C")[1].split(" ").map(Number);
  assert.equal(x1, points[0].x);
  assert.equal(y2, points[1].y);
  assert.deepEqual({ x, y }, points[1]);
  assert.equal(
    animated.at(-1).slice(animated[0].length),
    original.at(-1).slice(original[0].length),
  );
  assert.deepEqual(curve(points, true, true), curve(points, true));
});

test("a montagem móvel ganha percurso sem antecipar a corrente do portfólio", () => {
  const { assemblyLead } = require("../src/components/sections/process/process.ts");
  const lead = 0.6;
  const first = 0.126;
  for (const [height, viewport, distance] of [
    [632, 800, 424],
    [634, 844, 448],
    [588, 932, 497],
  ]) {
    const extra = assemblyLead(height, viewport);
    assert.ok(extra >= distance * 0.4 && extra <= distance * 0.6);
    const end = 1 - extra / height;
    const span = lead + (1 - lead) * end;
    const frame = (p) => processFrame(p, lead, first, end);
    let previous = 0;
    for (let i = 0; i <= 100; i++) {
      const current = frame(i / 100);
      const original = processFrame((i / 100) * span, lead, first);
      assert.ok(Math.abs(current.stage - original.stage) < 1e-8);
      assert.ok(current.fiber >= previous && current.fiber <= 1);
      previous = current.fiber;
    }
    assert.equal(previous, 1);
  }
});
