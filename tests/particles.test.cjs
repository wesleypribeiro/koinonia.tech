const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  createRibbonSampler,
  closingHeight,
} = require("../src/lib/particles.ts");

test("a Hero e o contato podem amostrar a trama sem interferir entre si", () => {
  const points = [];
  const first = createRibbonSampler((...p) => points.push(p));
  const copy = [];
  const second = createRibbonSampler((...p) => copy.push(p));
  first(1, 3, 5, 0);
  second(1, 3, 5, 0);
  first(0, 2, 3, 1);
  second(0, 2, 3, 1);
  assert.deepEqual(points, copy);
  assert.equal(points.length, 21);
  assert.deepEqual([points[0][2], points[5][2], points[10][2]], [-1, 0, 1]);
  assert.ok(points.every(([, u, v]) => u >= 0 && u < 1 && Math.abs(v) <= 1));
});

test("todas as curvas convergem na luz sem atravessar o piso", () => {
  for (let group = 0; group < 6; group++) {
    for (const v of [-1.65, -1, 0, 1, 1.65]) {
      assert.equal(closingHeight(1, v, group), 1);
      for (let i = 0; i < 100; i++)
        assert.ok(closingHeight(i / 100, v, group) < 1);
    }
  }
});
