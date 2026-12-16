const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  chooseQuality,
  frameBudget,
} = require("../src/lib/performance/quality.ts");

const full = {
  reduced: false,
  saveData: false,
  webgl: true,
  cores: 8,
  compact: false,
  phone: false,
};
test("prioriza acessibilidade, dados e suporte gráfico", () => {
  for (const item of [
    { phone: true },
    { reduced: true },
    { saveData: true },
    { webgl: false },
    { memory: 2, cores: 4 },
  ]) {
    assert.equal(chooseQuality({ ...full, ...item }), "eco");
  }
});
test("reduz a geometria em telas compactas ou com menos recursos", () => {
  assert.equal(chooseQuality(full), "high");
  for (const item of [{ compact: true }, { cores: 4 }, { memory: 2 }]) {
    assert.equal(chooseQuality({ ...full, ...item }), "balanced");
  }
});
function play(check, fps, seconds) {
  for (let i = 0; i < fps * seconds; i++) {
    const result = check(1 / fps);
    if (result) return result;
  }
}
test("tolera aquecimento, quedas isoladas e recuperação", () => {
  const check = frameBudget("high");
  assert.equal(play(check, 12, 2), undefined);
  assert.equal(play(check, 60, 6), undefined);
  assert.equal(play(check, 20, 1), undefined);
  assert.equal(play(check, 60, 6), undefined);
});
test("duas janelas lentas reduzem um nível de cada vez", () => {
  assert.equal(play(frameBudget("high"), 30, 6), "balanced");
  assert.equal(play(frameBudget("balanced"), 30, 6), undefined);
  assert.equal(play(frameBudget("balanced"), 15, 6), "eco");
});
