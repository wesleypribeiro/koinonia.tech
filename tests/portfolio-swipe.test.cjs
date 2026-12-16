const test = require("node:test");
const assert = require("node:assert/strict");
const {
  intent,
  commitSwipe,
  wrap,
} = require("../src/components/sections/portfolio/swipe.ts");

test("toque, diagonal e gesto vertical não capturam o arrasto do carrossel", () => {
  assert.equal(intent(-9, 8), "pending");
  assert.equal(intent(20, -21), "vertical");
  assert.equal(intent(-14, 30), "vertical");
  assert.equal(intent(-24, 8), "horizontal");
});

test("o swipe considera largura, velocidade e inversão no fim do percurso", () => {
  for (const side of [-1, 1]) {
    assert.equal(commitSwipe(70 * side, 360, 0), false);
    assert.equal(commitSwipe(85 * side, 360, 0), true);
    assert.equal(commitSwipe(85 * side, 560, 0), false);
    assert.equal(commitSwipe(32 * side, 360, 0.72 * side), true);
    assert.equal(commitSwipe(12 * side, 360, 0.88 * side), false);
    assert.equal(commitSwipe(112 * side, 360, -0.6 * side), false);
  }
});

test("a navegação circular mantém os quatro índices", () => {
  assert.equal(wrap(-1, 4), 3);
  assert.equal(wrap(4, 4), 0);
  assert.equal(wrap(2, 4), 2);
});
