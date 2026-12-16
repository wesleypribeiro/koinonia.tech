const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  steps,
  curve,
} = require("../src/components/sections/process/process.ts");

test("o processo segue a ordem de leitura da descoberta ao lançamento", () => {
  assert.deepEqual(
    steps.map((step) => step.title),
    [
      "Descoberta",
      "Planejamento",
      "Design e desenvolvimento",
      "Testes e validação",
      "Lançamento e evolução",
    ],
  );
  assert.ok(steps.every((step) => step.description.trim().length > 0));
});

for (const vertical of [false, true]) {
  test(`fibra ${vertical ? "vertical" : "horizontal"} passa pelos centros com tangentes contínuas`, () => {
    const points = [0, 75.4, 190, 310.3, 436, 561.25, 634].map((t, i) => {
      const offset = i % 2 ? 17 : 27;
      return vertical ? { x: offset, y: t } : { x: t, y: offset };
    });
    const prefixes = curve(points, vertical);
    assert.equal(prefixes.length, points.length - 1);
    prefixes.forEach((path, i) => {
      const segment = path.split(" C").at(-1).split(" ").map(Number);
      const [x1, y1, x2, y2, x, y] = segment;
      assert.deepEqual({ x, y }, points[i + 1]);
      assert.ok(path.startsWith(i ? prefixes[i - 1] : "M"));
      if (vertical) {
        assert.equal(x1, points[i].x);
        assert.equal(x2, x);
        assert.ok(points[i].y < y1 && y1 < y2 && y2 < y);
      } else {
        assert.equal(y1, points[i].y);
        assert.equal(y2, y);
        assert.ok(points[i].x < x1 && x1 < x2 && x2 < x);
      }
    });
  });
}
