const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { brand, symbol } = require("../src/lib/brand.ts");

function luminance(hex) {
  const rgb = hex
    .slice(1)
    .match(/../g)
    .map((part) => {
      const c = parseInt(part, 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

test("contraste WCAG AA da tipografia e da ação principal", () => {
  for (const [text, bg] of [
    ["graphite", "primary"],
    ["primary", "graphite"],
    ["light", "graphite"],
    ["white", "graphite"],
    ["white", "deep"],
  ]) {
    const [a, b] = [luminance(brand[text]), luminance(brand[bg])].sort(
      (a, b) => b - a,
    );
    const ratio = (a + 0.05) / (b + 0.05);
    console.log(text, bg, ratio.toFixed(2));
    assert.ok(ratio >= 4.5);
  }
});

test("as conexões, os nós e os arcos correspondem ao arquivo oficial", () => {
  const svg = fs.readFileSync("public/branding/simbolo_color.svg", "utf8");
  const paths = Array.from(svg.matchAll(/<path d="([^"]+)"/g), (m) => m[1]);
  assert.deepEqual(paths, [symbol.stem, ...symbol.branches, ...symbol.arcs]);
  const points = Array.from(
    svg.matchAll(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)"/g),
    (m) => [+m[1], +m[2], +m[3]],
  );
  const border = +svg.match(/<g fill="#FFFFFF"[^>]*stroke-width="(\d+)"/)[1];
  assert.deepEqual(
    points,
    symbol.nodes.map(([x, y]) => [x, y, symbol.radius - border / 2]),
  );
  assert.ok(svg.includes('stroke-width="' + symbol.stroke + '"'));
  assert.ok(svg.includes('stroke-width="' + symbol.arcStroke + '"'));
});
