const test = require("node:test");
const assert = require("node:assert/strict");
const {
  closingProgress,
} = require("../src/components/transitions/closingProgress.ts");

test("a saída de Sobre cobre o percurso disponível e é reversível", () => {
  for (const layout of [
    [890, 267, 530, 719],
    [983, 391, 615, 809],
    [365, -248, -79, 129],
  ]) {
    const progress = closingProgress(...layout);
    const offsets = Array.from(
      { length: 201 },
      (_, i) => (i * layout[0]) / 200,
    );
    const phases = offsets.map(progress);
    assert.equal(progress(-1), 0);
    assert.equal(phases[0], 0);
    assert.equal(phases.at(-1), 1);
    assert.equal(progress(layout[0] + 1), 1);
    assert.ok(phases.slice(1).every((p, i) => p >= phases[i]));
    assert.deepEqual(phases, offsets.reverse().map(progress).reverse());
  }
});

test("a chegada ao foco do WhatsApp precede a entrada das colunas", () => {
  const progress = closingProgress(1000, 330, 610, 810);
  assert.equal(progress(330), 0.55);
  assert.equal(progress(610), 0.75);
  assert.equal(progress(810), 0.9);
  assert.ok(progress(910) > 0.9 && progress(910) < 1);
});

const {
  filamentPath,
} = require("../src/components/transitions/filamentPath.ts");
const { cubic } = require("../src/components/transitions/geometry.ts");

test("os dois filamentos contornam o conteúdo e chegam ao mesmo foco abaixo da ação", () => {
  for (const width of [320, 360, 375, 390, 412, 430]) {
    const gutter = width * 0.05;
    const size = width * 0.78;
    const story = Math.max(58, width * 0.16) + size * 0.0596;
    const floor = story + 470;
    const button = floor + 384;
    const focus = button + 80;
    for (const disk of [470, 986]) {
      const origin = (width - size) / 2 + (disk / 1254) * size;
      const path = filamentPath(
        { width, gutter, story, floor, button, focus },
        origin,
        disk === 986,
      );
      assert.deepEqual(path[0].slice(0, 3), [0.1, origin, 0]);
      assert.deepEqual(path.at(-1).slice(0, 3), [0.95, width / 2, focus]);
      let previous = 0;
      for (let i = 1; i < path.length; i++) {
        const [p, x, y, dx, dy] = path[i - 1];
        const [q, a, b, u, v] = path[i];
        assert.ok(q > p);
        for (let j = 1; j <= 50; j++) {
          const point = cubic(
            { x, y },
            { x: x + dx, y: y + dy },
            { x: a - u, y: b - v },
            { x: a, y: b },
            j / 50,
          );
          assert.ok(point.y >= previous);
          previous = point.y;
          const edge = Math.min(point.x, width - point.x);
          assert.ok(edge >= 5);
          if (point.y >= story && point.y <= floor - 89) {
            assert.ok(
              edge <= gutter / 2,
              "mantém metade da margem livre para o texto",
            );
          }
          if (
            (point.y >= story && point.y <= floor - 72) ||
            (point.y >= floor + 88 && point.y <= button)
          ) {
            assert.ok(edge < gutter - 2);
          }
        }
      }
    }
  }
});
