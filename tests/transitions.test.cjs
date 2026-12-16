const test = require("node:test");
const assert = require("node:assert/strict");
const {
  choreography,
  cubic,
  smooth,
} = require("../src/components/transitions/geometry.ts");

test("A curva sai do centro do nó e termina no ponto de chegada", () => {
  const points = [
    { x: 50, y: 10 },
    { x: 80, y: 10 },
    { x: 95, y: 30 },
    { x: 95, y: 60 },
  ];
  assert.deepEqual(cubic(...points, 0), points[0]);
  assert.deepEqual(cubic(...points, 1), points[3]);
  assert.deepEqual(cubic(...points, 0.5), { x: 83.75, y: 23.75 });
  assert.equal(smooth(0.15, 0.15, 0.64), 0);
  assert.equal(smooth(0.65, 0.15, 0.64), 1);
});

test("A revelação acompanha a entrada do título e da grade", () => {
  const phase = choreography(820, 900, 120, 300);
  assert.equal(phase(210), 0.65);
  assert.ok(Math.abs(phase(390) - 0.85) < 1e-6);
});

test("A progressão é limitada e reversível mesmo com a Hero maior que a tela", () => {
  for (const layout of [
    [688, 768, 96, 280],
    [764, 844, 72, 270],
    [600, 340, 436, 630],
  ]) {
    const phase = choreography(...layout);
    const distance = layout[0];
    const offsets = Array.from({ length: 101 }, (_, i) => (i * distance) / 100);
    const forward = offsets.map(phase);
    assert.equal(phase(-80), 0);
    assert.equal(phase(distance + 80), 1);
    assert.deepEqual(forward, offsets.reverse().map(phase).reverse());
    assert.ok(forward.slice(1).every((p, i) => p > forward[i]));
  }
});
