const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  prepareCover,
  prepareScene,
  watchCover,
  canAnticipate,
  needsHeadStart,
} = require("../src/components/sections/portfolio/projectMedia.ts");
const { wrap } = require("../src/components/sections/portfolio/swipe.ts");

test("Só antecipa a intenção se a conexão permitir, inclusive sem Network Information", () => {
  assert.equal(canAnticipate(), true);
  assert.equal(canAnticipate({ effectiveType: "4g", saveData: true }), false);
  for (const effectiveType of ["slow-2g", "2g"])
    assert.equal(canAnticipate({ effectiveType }), false);
  assert.equal(canAnticipate({ effectiveType: "3g" }), true);
  assert.equal(canAnticipate({ effectiveType: "3g", saveData: true }), false);
  assert.equal(canAnticipate({ effectiveType: "4g" }), true);
});

test("O catálogo não determina a fila. Mesma capa em voo é compartilhada e pode ser tentada novamente", async (t) => {
  const loads = [];
  const prev = global.Image;
  t.after(() => {
    if (prev) global.Image = prev;
    else delete global.Image;
  });
  class Image {
    decode() {
      loads.push(this.src);
      return this.src === "0-bg" && loads.length === 2
        ? Promise.reject(new Error("offline"))
        : Promise.resolve();
    }
  }
  global.Image = Image;
  for (const count of [4, 10, 20, 30]) {
    const projects = Array.from({ length: count }, (_, i) => ({
      background: i + "-bg",
      screenshot: i + "-shot",
      extendedScreenshot: i + "-tour",
      scene: { assets: { leaf: i + "-leaf" } },
    }));
    assert.equal(loads.length, 0);
    const first = projects[wrap(count, count)];
    const waiting = [prepareCover(first), prepareCover(first)];
    assert.deepEqual(loads, ["0-shot", "0-bg"]);
    await Promise.all(waiting.map((p) => assert.rejects(p, /offline/)));
    await prepareCover(first);
    const last = projects[wrap(-1, count)];
    await prepareCover(last);
    prepareScene(last);
    assert.deepEqual(loads.slice(2), [
      "0-shot",
      "0-bg",
      count - 1 + "-shot",
      count - 1 + "-bg",
      count - 1 + "-leaf",
    ]);
    loads.length = 0;
  }
});

test("A mudança de direção e a desmontagem invalidam observações, inclusive no acerto de cache", async () => {
  const image = () =>
    Object.assign(new EventTarget(), { complete: false, naturalWidth: 0 });
  const pictures = [image(), image(), image()];
  const article = { querySelectorAll: () => pictures };
  const results = [];
  const watch = () => watchCover(article, (ok) => results.push(ok));
  const leave = watch();
  leave();
  watch();
  const end = (i, width) => {
    Object.assign(pictures[i], { complete: true, naturalWidth: width });
    pictures[i].dispatchEvent(new Event(width ? "load" : "error"));
  };
  end(0, 50);
  end(2, 100);
  assert.deepEqual(results, []);
  end(1, 0);
  assert.deepEqual(results, [false]);
  end(1, 120);
  const stop = watch();
  stop();
  watch();
  await Promise.resolve();
  end(1, 0);
  assert.deepEqual(results, [false, true]);
});

test("A reserva mede até a entrega ao artigo e tolera a ausência de registros", (t) => {
  const image = { currentSrc: "/cover.webp" };
  const find = t.mock.method(performance, "getEntriesByName", () => []);
  assert.equal(needsHeadStart(image), false);
  find.mock.mockImplementation(() => [{ startTime: performance.now() }]);
  assert.equal(needsHeadStart(image), false);
  find.mock.mockImplementation(() => [{ startTime: performance.now() - 180 }]);
  assert.equal(needsHeadStart(image), true);
});
